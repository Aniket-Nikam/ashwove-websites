import { chromium } from "playwright-core";
export const browser = await chromium.launch({
	executablePath:
		process.env.CHROME ||
		"C:/Users/Aniket/AppData/Local/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-win64/chrome-headless-shell.exe",
});
