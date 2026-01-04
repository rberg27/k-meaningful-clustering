# Frontend

React + Vite frontend for K-Meaningful Clustering application.

## Features

- Modern React with Vite for fast development
- Drag-and-drop cluster management (react-beautiful-dnd)
- Responsive design
- Beautiful gradient UI
- Real-time updates

## Project Structure

```
src/
├── components/
│   ├── FileUpload.jsx         # Excel file upload
│   ├── ClusterConfig.jsx      # Clustering configuration
│   ├── ClusterView.jsx        # Interactive cluster view
│   └── ProjectManager.jsx     # Save/load projects
├── App.jsx                    # Main app component
├── App.css                    # Global styles
├── main.jsx                   # Entry point
└── index.css                  # Base styles
```

## Development

```bash
# Install dependencies
npm install

# Run dev server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Environment Variables

Create `.env` file:
```
VITE_API_URL=http://localhost:8000
```

For production (Vercel/Netlify):
```
VITE_API_URL=https://your-backend.up.railway.app
```

## Components

### FileUpload
- Drag-and-drop Excel file upload
- File validation
- Upload progress

### ClusterConfig
- Number of clusters selection (3-10)
- Value column selection
- Demographics column selection

### ClusterView
- Interactive cluster cards
- Drag-and-drop individuals between clusters
- Statistics panel for each cluster
- Demographics summary

### ProjectManager
- Save project with passcode generation
- Load project with passcode
- Upload/download JSON files

## Styling

- CSS-in-JS approach with component-specific CSS files
- Gradient background theme
- Card-based layout
- Smooth animations and transitions

## Building for Production

```bash
npm run build
```

Output will be in `dist/` directory.

## Deploying to Vercel

1. Push to GitHub
2. Import to Vercel
3. Set root directory to `frontend`
4. Add `VITE_API_URL` environment variable
5. Deploy!

## Deploying to Netlify

1. Push to GitHub
2. Import to Netlify
3. Configure:
   - Base directory: `frontend`
   - Build command: `npm run build`
   - Publish directory: `frontend/dist`
4. Add `VITE_API_URL` environment variable
5. Deploy!
