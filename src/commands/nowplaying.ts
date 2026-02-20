import { ChatInputCommandInteraction, MessageFlags, SlashCommandBuilder } from "discord.js";
import { musicQueue } from "../MusicQueue";
import { errorEmbed, nowPlayingEmbed } from "../embeds";

export const data = new SlashCommandBuilder().setName("nowplaying").setDescription("Показати поточний трек");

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

	await interaction.reply({
		embeds: [nowPlayingEmbed(queue.currentTrack, queue.volume)]
	});
}
