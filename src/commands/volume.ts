import { ChatInputCommandInteraction, MessageFlags, SlashCommandBuilder } from "discord.js";
import { musicQueue } from "../MusicQueue";
import { errorEmbed, volumeChangedEmbed } from "../embeds";

export const data = new SlashCommandBuilder()
	.setName("volume")
	.setDescription("Змінити гучність відтворення (0-200)")
	.addIntegerOption((option) =>
		option
			.setName("level")
			.setDescription("Рівень гучності від 0 до 200")
			.setMinValue(0)
			.setMaxValue(200)
			.setRequired(true)
	);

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

	const level = interaction.options.getInteger("level", true);
	musicQueue.setVolume(guildId, level);

	await interaction.reply({ embeds: [volumeChangedEmbed(level)] });
}
