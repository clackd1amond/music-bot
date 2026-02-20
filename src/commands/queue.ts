import { ChatInputCommandInteraction, MessageFlags, SlashCommandBuilder } from "discord.js";
import { musicQueue } from "../MusicQueue";
import { errorEmbed, queueEmbed } from "../embeds";

export const data = new SlashCommandBuilder()
	.setName("queue")
	.setDescription("Показати чергу відтворення")
	.addIntegerOption((option) =>
		option.setName("page").setDescription("Номер сторінки").setMinValue(1).setRequired(false)
	);

export async function execute(interaction: ChatInputCommandInteraction): Promise<void> {
	const guildId = interaction.guildId!;
	const queue = musicQueue.get(guildId);

	if (!queue) {
		await interaction.reply({
			embeds: [errorEmbed("Черга порожня. Використай `/play` щоб додати трек.")],
			flags: [MessageFlags.Ephemeral],
		});
		return;
	}

	const tracksPerPage = 10;
	const totalPages = Math.max(1, Math.ceil(queue.tracks.length / tracksPerPage));
	const page = Math.min(interaction.options.getInteger("page") ?? 1, totalPages);

	await interaction.reply({
		embeds: [queueEmbed(queue.tracks, queue.currentTrack, queue.volume, page, totalPages)]
	});
}
