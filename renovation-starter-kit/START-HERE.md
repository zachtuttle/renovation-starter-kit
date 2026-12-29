# Start here

This folder is a renovation planner that you run with Claude (Anthropic's AI assistant). You talk, Claude does the research and keeps the files. You never have to edit a file yourself.

## What's in the folder

- **index.html** — your planner. Double-click to open it in your browser. It has tabs for decisions, options you're comparing, contractors, drawings and photos. Every option card has buttons: **Final**, **Finalist**, **Research**, **Archive**.
- **Start (Mac).command** / **Start (Windows).bat** — opens the same planner, but your button clicks save straight into the folder so Claude can read them. (If Windows says Python isn't installed, just use index.html and the **Copy picks** button.)
- **CLAUDE.md** — instructions for Claude. You don't need to read it.
- **PROJECT-INSTRUCTIONS.txt** — text to paste into a Claude Project if you're using the website instead of the desktop app (see Option B).
- **docs/**, **data/**, **images/**, **build-pack/** — where Claude keeps the research, decisions, drawings and shopping lists.

## Step 1: Put the folder somewhere safe

Move this whole folder into **iCloud Drive**, **OneDrive**, **Dropbox** or **Google Drive**. That's your backup.

## Step 2: Choose how you'll use Claude

**Option A — the full system (recommended).** Install the **Claude desktop app** (claude.ai/download), sign in, and start a session that works on a folder of files on your computer. In the app that's **Cowork** or the **Code** tab, depending on your version. Choose this folder. Claude can now read and update everything here.

**Option B — website only (simplest, lighter).** On claude.ai, click **Projects → Create project**, name it after your renovation, and paste everything in `PROJECT-INSTRUCTIONS.txt` into the project's **instructions**. Claude can't update the planner from the website, but it keeps your decision list in the chat, and you save the summaries into the project's files.

## Step 3: Your first message

> Read CLAUDE.md first and follow it. I'm renovating my ______. Interview me and set this project up.

Claude will ask you questions a couple at a time, then set up the planner for your project and tell you the first things to decide.

## Step 4: The everyday loop

1. Open the planner and click **Final / Finalist / Research / Archive** on the options.
2. Tell Claude what you want next: "Research tile for the shower", "Compare these two quotes", "What do I need to measure?"
3. Claude researches, adds options to the planner, and moves decisions to **REC** (recommended). You say yes or no, and Claude marks it **LOCKED**.

The full guide, with tips on memory and getting good results from AI, is at https://zachtuttle.github.io/renovation-starter-kit/
