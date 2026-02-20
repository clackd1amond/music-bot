import {
	ChatInputCommandInteraction,
	Client,
	Collection,
	GatewayIntentBits,
	MessageFlags,
	SlashCommandBuilder,
	SlashCommandOptionsOnlyBuilder
} from "discord.js";
import "dotenv/config";
import * as clear from "./commands/clear";
import * as nowplaying from "./commands/nowplaying";
import * as pause from "./commands/pause";
import * as play from "./commands/play";
import * as queue from "./commands/queue";
import * as resume from "./commands/resume";
import * as skip from "./commands/skip";
import * as stop from "./commands/stop";
import * as volume from "./commands/volume";

interface Command {
	data: SlashCommandBuilder | SlashCommandOptionsOnlyBuilder;
	execute: (interaction: ChatInputCommandInteraction) => Promise<void>;
}

const client = new Client({
	intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildVoiceStates, GatewayIntentBits.GuildMessages]
});

const commands = new Collection<string, Command>();

const commandModules: Command[] = [play, pause, resume, stop, skip, queue, clear, volume, nowplaying];

for (const mod of commandModules) {
	commands.set(mod.data.name, mod);
}

client.once("clientReady", (c) => {
	console.log(`✅ Бот запущено як ${c.user.tag}`);
});

client.on("interactionCreate", async (interaction) => {
	if (!interaction.isChatInputCommand()) return;

	const command = commands.get(interaction.commandName);
	if (!command) return;

	try {
		await command.execute(interaction);
	} catch (error) {
		console.error(`Error executing command ${interaction.commandName}:`, error);
		const errorMessage = {
			content: "❌ Сталася помилка під час виконання команди.",
			flags: [MessageFlags.Ephemeral],
		};
		if (interaction.replied || interaction.deferred) {
			await interaction.followUp(errorMessage).catch(() => {});
		} else {
			await interaction.reply(errorMessage).catch(() => {});
		}
	}
});

client.login(process.env.DISCORD_TOKEN);
