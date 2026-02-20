import { ChatInputCommandInteraction, MessageFlags, SlashCommandBuilder } from "discord.js";
import { musicQueue } from "../MusicQueue";
import { errorEmbed, queueClearedEmbed } from "../embeds";

export const data = new SlashCommandBuilder().setName("clear").setDescription("Очистити чергу відтворення");

export async function execute(interaction: ChatInputCommandInteraction): Promise<void> {
	const guildId = interaction.guildId!;
	const queue = musicQueue.get(guildId);

	if (!queue) {
		await interaction.reply({
			embeds: [errorEmbed("Черга вже порожня.")],
			flags: [MessageFlags.Ephemeral],
		});
		return;
	}

	queue.tracks = [];
	await interaction.reply({ embeds: [queueClearedEmbed()] });
}
