import { ChatInputCommandInteraction, MessageFlags, SlashCommandBuilder } from "discord.js";
import { musicQueue } from "../MusicQueue";
import { errorEmbed, skippedEmbed } from "../embeds";

export const data = new SlashCommandBuilder().setName("skip").setDescription("Пропустити поточний трек");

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

	const skipped = queue.currentTrack;
	queue.audioPlayer.stop();
	await interaction.reply({ embeds: [skippedEmbed(skipped)] });
}
