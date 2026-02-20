import {
	AudioPlayerStatus,
	createAudioPlayer,
	createAudioResource,
	entersState,
	StreamType,
	VoiceConnection,
	VoiceConnectionStatus
} from "@discordjs/voice";
import { TextChannel } from "discord.js";
import { errorEmbed, infoEmbed, nowPlayingEmbed } from "./embeds";
import { GuildQueue, Track } from "./types";
import { getAudioStream } from "./youtube";

export class MusicQueue {
	private queues: Map<string, GuildQueue> = new Map();

	get(guildId: string): GuildQueue | undefined {
		return this.queues.get(guildId);
	}

	create(guildId: string, connection: VoiceConnection, textChannel: TextChannel): GuildQueue {
		const audioPlayer = createAudioPlayer();
		const queue: GuildQueue = {
			tracks: [],
			currentTrack: null,
			audioPlayer,
			connection,
			textChannel,
			volume: 100,
			currentResource: null,
			isPlaying: false,
			loop: false
		};

		connection.subscribe(audioPlayer);
		this.queues.set(guildId, queue);
		this.setupPlayerEvents(guildId, queue);
		this.setupConnectionEvents(guildId, queue, connection);

		return queue;
	}

	private setupConnectionEvents(guildId: string, queue: GuildQueue, connection: VoiceConnection): void {
		connection.on(VoiceConnectionStatus.Disconnected, async () => {
			try {
				await Promise.race([
					entersState(connection, VoiceConnectionStatus.Signalling, 5_000),
					entersState(connection, VoiceConnectionStatus.Connecting, 5_000)
				]);
			} catch {
				this.destroy(guildId);
			}
		});

		connection.on(VoiceConnectionStatus.Destroyed, () => {
			this.queues.delete(guildId);
		});
	}

	private setupPlayerEvents(guildId: string, queue: GuildQueue): void {
		queue.audioPlayer.on(AudioPlayerStatus.Idle, () => {
			if (queue.loop && queue.currentTrack) {
				this.playTrack(guildId, queue.currentTrack);
				return;
			}
			const next = queue.tracks.shift();
			if (next) {
				this.playTrack(guildId, next);
			} else {
				queue.currentTrack = null;
				queue.isPlaying = false;
				queue.textChannel
					.send({
						embeds: [infoEmbed("⏹️ Черга завершена", "Всі треки відіграно. Додайте нові треки командою `/play`.")]
					})
					.catch(() => {});
			}
		});

		queue.audioPlayer.on("error", (error) => {
			console.error(`Audio player error in guild ${guildId}:`, error);
			queue.textChannel.send({ embeds: [errorEmbed(`Помилка відтворення: ${error.message}`)] }).catch(() => {});
			const next = queue.tracks.shift();
			if (next) {
				this.playTrack(guildId, next);
			} else {
				queue.currentTrack = null;
				queue.isPlaying = false;
			}
		});
	}

	async playTrack(guildId: string, track: Track): Promise<void> {
		const queue = this.queues.get(guildId);
		if (!queue) return;

		queue.currentTrack = track;
		queue.isPlaying = true;

		try {
			const stream = getAudioStream(track.url);
			const resource = createAudioResource(stream, {
				inputType: StreamType.OggOpus,
				inlineVolume: true
			});

			resource.volume?.setVolumeLogarithmic(queue.volume / 100);
			queue.currentResource = resource;
			queue.audioPlayer.play(resource);

			await queue.textChannel.send({
				embeds: [nowPlayingEmbed(track, queue.volume)]
			});
		} catch (error) {
			console.error(`Failed to play track ${track.url}:`, error);
			await queue.textChannel.send({
				embeds: [errorEmbed(`Не вдалося відтворити: **${track.title}**\nПропускаю до наступного треку...`)]
			});
			const next = queue.tracks.shift();
			if (next) {
				await this.playTrack(guildId, next);
			} else {
				queue.currentTrack = null;
				queue.isPlaying = false;
			}
		}
	}

	setVolume(guildId: string, volume: number): boolean {
		const queue = this.queues.get(guildId);
		if (!queue) return false;

		queue.volume = volume;
		if (queue.currentResource?.volume) {
			queue.currentResource.volume.setVolumeLogarithmic(volume / 100);
		}
		return true;
	}

	destroy(guildId: string): void {
		const queue = this.queues.get(guildId);
		if (!queue) return;

		queue.audioPlayer.stop(true);
		try {
			queue.connection.destroy();
		} catch {}
		this.queues.delete(guildId);
	}
}

export const musicQueue = new MusicQueue();
