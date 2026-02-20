import { ChatInputCommandInteraction, MessageFlags, SlashCommandBuilder } from "discord.js";
import { musicQueue } from "../MusicQueue";
import { errorEmbed, stoppedEmbed } from "../embeds";

export const data = new SlashCommandBuilder().setName("stop").setDescription("Зупинити відтворення та очистити чергу");

export async function execute(interaction: ChatInputCommandInteraction): Promise<void> {
	const guildId = interaction.guildId!;
	const queue = musicQueue.get(guildId);

	if (!queue) {
		await interaction.reply({
			embeds: [errorEmbed("Бот не підключений до голосового каналу.")],
			flags: [MessageFlags.Ephemeral],
		});
		return;
	}

	musicQueue.destroy(guildId);
	await interaction.reply({ embeds: [stoppedEmbed()] });
}
