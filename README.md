# ide-components

All the components you need to build your own IDE, in one place.

## Components

| Component   | Purpose                                              |
| ----------- | ---------------------------------------------------- |
| `SplitPane` | Two resizable panes, side by side or stacked         |
| `TabBar`    | Open-file tabs with close buttons and a dirty marker |
| `FileTree`  | Nested explorer for folders and files                |
| `CodeEditor`| Text editor with line numbers and Tab indent         |
| `Terminal`  | Command output log with an input line                |
| `StatusBar` | Status text along the bottom of the window           |

Import them from `src/components`:

```tsx
import { SplitPane, CodeEditor, TabBar } from "./components";
```

## Run it

```bash
npm install
npm run dev       # start the demo at http://localhost:5173
npm run build     # typecheck and produce a production build
```

The demo in `src/App.tsx` wires all six components together.
