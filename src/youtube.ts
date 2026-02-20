import { spawn } from "child_process";
import { Readable } from "stream";
import YTDlpWrap from "yt-dlp-wrap";
import ytpl from "ytpl";
import { Track } from "./types";

const ytDlp = new YTDlpWrap();

export function isPlaylistUrl(url: string): boolean {
	return url.includes("list=") && (url.includes("youtube.com") || url.includes("youtu.be"));
}

export function isYouTubeUrl(url: string): boolean {
	return (
		url.includes("youtube.com/watch") ||
		url.includes("youtu.be/") ||
		url.includes("youtube.com/live/") ||
		url.includes("youtube.com/shorts/")
	);
}

function formatDuration(seconds: number): string {
	if (!seconds || isNaN(seconds)) return "0:00";
	const h = Math.floor(seconds / 3600);
	const m = Math.floor((seconds % 3600) / 60);
	const s = Math.floor(seconds % 60);
	if (h > 0) {
		return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
	}
	return `${m}:${String(s).padStart(2, "0")}`;
}

export async function getTrackInfo(url: string, requestedBy: string): Promise<Track> {
	const info = await ytDlp.getVideoInfo(url);

	return {
		url: info.webpage_url || url,
		title: info.title || "Невідомий трек",
		duration: formatDuration(info.duration),
		thumbnail: info.thumbnail || `https://img.youtube.com/vi/${info.id}/maxresdefault.jpg`,
		requestedBy,
		isLive: info.is_live === true || info.live_status === "is_live"
	};
}

export async function searchYouTube(query: string, requestedBy: string): Promise<Track> {
	const info = await ytDlp.getVideoInfo(`ytsearch1:${query}`);

	return {
		url: info.webpage_url || `https://www.youtube.com/watch?v=${info.id}`,
		title: info.title || "Невідомий трек",
		duration: formatDuration(info.duration),
		thumbnail: info.thumbnail || `https://img.youtube.com/vi/${info.id}/maxresdefault.jpg`,
		requestedBy,
		isLive: info.is_live === true || info.live_status === "is_live"
	};
}

export async function getPlaylistTracks(url: string, requestedBy: string): Promise<{ tracks: Track[]; title: string }> {
	const playlist = await ytpl(url, { limit: Infinity });

	const tracks: Track[] = playlist.items.map((item) => ({
		url: item.shortUrl,
		title: item.title,
		duration: item.duration || "0:00",
		thumbnail: item.bestThumbnail?.url || "",
		requestedBy,
		isLive: item.isLive
	}));

	return { tracks, title: playlist.title };
}

export function getAudioStream(url: string): Readable {
	const ytDlpBin = ytDlp.getBinaryPath();

	const ytDlpProc = spawn(ytDlpBin, [
		url,
		"-f",
		"bestaudio/best",
		"--no-playlist",
		"-o",
		"-",
		"--quiet",
		"--no-warnings"
	]);

	const ffmpegProc = spawn("ffmpeg", [
		"-i",
		"pipe:0",
		"-f",
		"ogg",
		"-acodec",
		"libopus",
		"-ar",
		"48000",
		"-ac",
		"2",
		"-b:a",
		"128k",
		"-vn",
		"pipe:1"
	]);

	ytDlpProc.stdout.pipe(ffmpegProc.stdin);

	ytDlpProc.stderr.on("data", (data: Buffer) => {
		const msg = data.toString().trim();
		if (msg) console.error("[yt-dlp]", msg);
	});

	ffmpegProc.stderr.on("data", (data: Buffer) => {
		const msg = data.toString().trim();
		if (msg && !msg.startsWith("size=") && !msg.startsWith("frame=")) {
			console.error("[ffmpeg]", msg);
		}
	});

	ytDlpProc.on("error", (err) => console.error("[yt-dlp process]", err));
	ffmpegProc.on("error", (err) => console.error("[ffmpeg process]", err));

	ytDlpProc.stdout.on("error", (err: NodeJS.ErrnoException) => {
		if (err.code !== "EPIPE") console.error("[yt-dlp stdout]", err);
	});
	ffmpegProc.stdin.on("error", (err: NodeJS.ErrnoException) => {
		if (err.code !== "EPIPE") console.error("[ffmpeg stdin]", err);
	});

	return ffmpegProc.stdout as unknown as Readable;
}
