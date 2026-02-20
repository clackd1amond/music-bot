import { AudioPlayerStatus } from "@discordjs/voice";
import { ChatInputCommandInteraction, MessageFlags, SlashCommandBuilder } from "discord.js";
import { musicQueue } from "../MusicQueue";
import { errorEmbed, pausedEmbed } from "../embeds";

export const data = new SlashCommandBuilder().setName("pause").setDescription("Поставити відтворення на паузу");

export async function execute(interaction: ChatInputCommandInteraction): Promise<void> {
	const guildId = interaction.guildId!;
	const queue = musicQueue.get(guildId);

	if (!queue || !queue.currentTrack) {
		await interaction.reply({
			embeds: [errorEmbed("Зараз нічого не грає.")],
			flags: [MessageFlags.Ephemeral],
		});
		return;
	}

	if (queue.audioPlayer.state.status === AudioPlayerStatus.Paused) {
		await interaction.reply({
			embeds: [errorEmbed("Відтворення вже на паузі. Використай `/resume` для продовження.")],
			flags: [MessageFlags.Ephemeral],
		});
		return;
	}

	queue.audioPlayer.pause();
	await interaction.reply({ embeds: [pausedEmbed(queue.currentTrack)] });
}
