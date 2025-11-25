# Password Rules Game

A frontend-only password rules game where rules progressively appear as you satisfy the current ones.

## Getting Started

To run the application locally:

```bash
cd client
npm install
npm start
```

The application will start on `http://localhost:3000/public` and automatically open in your browser.

## Project Structure

```
client/
├── package.json          # Dependencies and scripts
├── vite.config.js        # Vite configuration
├── tsconfig.json         # TypeScript configuration
├── public/
│   └── index.html        # Main HTML file with styling
└── src/
    ├── main.ts           # Game logic and DOM manipulation
    └── rules.ts          # Rule definitions and interfaces
```

## How It Works

1. **Progressive Rules**: Start with one rule, unlock more as you satisfy current ones
2. **Real-time Validation**: Rules are checked with every character you type
3. **Visual Feedback**: Clear indicators show which rules pass/fail
4. **Responsive Design**: Works on desktop and mobile devices

## Adding More Rules

To add new rules, simply extend the `rules` array in `src/rules.ts`. Each rule needs:

- `id`: Unique identifier
- `title`: Display name
- `description`: What the rule requires
- `validate()`: Function that returns `{ passed: boolean, message?: string }`

## Technologies Used

- **TypeScript** - Type safety and modern JavaScript features
- **Vite** - Fast development server and build tool
- **Vanilla HTML/CSS/JS** - No external frameworks, just modern web standards