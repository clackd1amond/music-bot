import { entersState, joinVoiceChannel, VoiceConnectionStatus } from "@discordjs/voice";
import { ChatInputCommandInteraction, GuildMember, SlashCommandBuilder, TextChannel, VoiceChannel } from "discord.js";
import { addedToQueueEmbed, errorEmbed, nowPlayingEmbed, playlistAddedEmbed } from "../embeds";
import { musicQueue } from "../MusicQueue";
import { getPlaylistTracks, getTrackInfo, isPlaylistUrl, isYouTubeUrl, searchYouTube } from "../youtube";

export const data = new SlashCommandBuilder()
	.setName("play")
	.setDescription("Відтворити трек або плейлист з YouTube")
	.addStringOption((option) =>
		option.setName("query").setDescription("Посилання на YouTube або пошуковий запит").setRequired(true)
	);

export async function execute(interaction: ChatInputCommandInteraction): Promise<void> {
	await interaction.deferReply();

	const member = interaction.member as GuildMember;
	const voiceChannel = member.voice.channel as VoiceChannel | null;

	if (!voiceChannel) {
		await interaction.editReply({
			embeds: [errorEmbed("Ти маєш бути в голосовому каналі!")]
		});
		return;
	}

	const query = interaction.options.getString("query", true);
	const guildId = interaction.guildId!;
	const textChannel = interaction.channel as TextChannel;
	const requestedBy = `<@${interaction.user.id}>`;

	let queue = musicQueue.get(guildId);

	if (!queue) {
		const connection = joinVoiceChannel({
			channelId: voiceChannel.id,
			guildId: guildId,
			adapterCreator: interaction.guild!.voiceAdapterCreator
		});

		try {
			await entersState(connection, VoiceConnectionStatus.Ready, 30_000);
		} catch {
			connection.destroy();
			await interaction.editReply({
				embeds: [errorEmbed("Не вдалося підключитися до голосового каналу.")]
			});
			return;
		}

		queue = musicQueue.create(guildId, connection, textChannel);
	}

	try {
		if (isPlaylistUrl(query)) {
			const { tracks, title } = await getPlaylistTracks(query, requestedBy);

			if (tracks.length === 0) {
				await interaction.editReply({
					embeds: [errorEmbed("Плейлист порожній або недоступний.")]
				});
				return;
			}

			const wasEmpty = !queue.isPlaying && queue.tracks.length === 0;

			if (wasEmpty) {
				const first = tracks.shift()!;
				queue.tracks.push(...tracks);
				await interaction.editReply({
					embeds: [playlistAddedEmbed(title, tracks.length + 1, requestedBy)]
				});
				await musicQueue.playTrack(guildId, first);
			} else {
				queue.tracks.push(...tracks);
				await interaction.editReply({
					embeds: [playlistAddedEmbed(title, tracks.length, requestedBy)]
				});
			}
		} else {
			const track = isYouTubeUrl(query)
				? await getTrackInfo(query, requestedBy)
				: await searchYouTube(query, requestedBy);

			if (!queue.isPlaying && queue.tracks.length === 0) {
				await interaction.editReply({
					embeds: [nowPlayingEmbed(track, queue.volume)]
				});
				await musicQueue.playTrack(guildId, track);
			} else {
				queue.tracks.push(track);
				const position = queue.tracks.length;
				await interaction.editReply({
					embeds: [addedToQueueEmbed(track, position)]
				});
			}
		}
	} catch (error) {
		console.error("Play command error:", error);
		await interaction.editReply({
			embeds: [errorEmbed("Не вдалося знайти або відтворити трек. Перевір посилання або запит.")]
		});
	}
}
