# Speech Translator

A real-time speech translator for meetings with minimal latency, built with Next.js, TypeScript, and Tailwind CSS.

## Features

- 🎤 **Real-time Speech Capture** - Web Audio API with microphone access
- 🔇 **Voice Activity Detection (VAD)** - Intelligent silence detection
- 🗣️ **Dual STT Strategy** - Web Speech API (client) + OpenAI Whisper (server fallback)
- 🌐 **AI Translation** - OpenAI GPT-4o-mini for high-quality translation
- 🎨 **Modern UI** - Responsive design with Tailwind CSS
- 📝 **Transcript Management** - Copy, download, and punctuation controls

## Tech Stack

- **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS
- **Audio Processing**: Web Audio API, Web Speech API
- **AI Services**: OpenAI GPT-4o-mini, OpenAI Whisper
- **State Management**: React hooks + Context API

## Getting Started

### Prerequisites

- Node.js 18+ 
- OpenAI API key

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd speech-translator
```

2. Install dependencies:
```bash
npm install
```

3. Create environment variables:
```bash
cp .env.example .env.local
```

4. Add your OpenAI API key to `.env.local`:
```
OPENAI_API_KEY=your_openai_api_key_here
```

5. Run the development server:
```bash
npm run dev
```

6. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Usage

1. **Grant Microphone Permission** - Allow the app to access your microphone
2. **Select Languages** - Choose source and target languages
3. **Start Recording** - Click the microphone button to begin
4. **View Translation** - See real-time transcription and translation
5. **Manage Transcripts** - Copy or download the conversation

## Project Structure

```
src/
├── app/                 # Next.js App Router pages
├── components/          # React components
│   ├── ui/             # Reusable UI components
│   ├── audio/          # Audio processing components
│   ├── translation/    # Translation interface
│   └── controls/       # Control components
├── hooks/              # Custom React hooks
├── lib/                # Utility functions and configurations
├── context/            # React context providers
└── types/              # TypeScript type definitions
```

## API Routes

- `/api/translate` - OpenAI GPT-4o-mini translation endpoint
- `/api/stt` - OpenAI Whisper speech-to-text fallback

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License - see LICENSE file for details.
