# Below Zero - 3D Interactive Carousel

An immersive 3D carousel experience built with Three.js, featuring dynamic snow particles, volumetric fog, and interactive camera controls.

## Features

- **3D Carousel**: Interactive boxes with dark greyish tones
- **Snow Effects**: Animated snow particles falling from the sky
- **Volumetric Fog**: High-resolution floor fog with noise patterns
- **Dynamic Lighting**: Multiple light sources including emissive square rings
- **Camera Controls**: Mouse-controlled camera movement with smooth interpolation
- **Text Overlay**: HTML-based text and button overlay with camera-responsive tilt
- **Basic Objects**: Randomized geometric objects inside each container
- **Smooth Animations**: GSAP-powered animations for all interactions

## Technologies Used

- **Three.js**: 3D rendering and scene management
- **GSAP**: Animation and timeline management
- **HTML5/CSS3**: UI and styling
- **WebGL**: Hardware-accelerated 3D graphics

## Project Structure

```
├── index.html              # Main HTML file
├── css/                    # Stylesheets
│   ├── carousel-*.css     # Custom carousel styles
│   ├── normalize.css      # CSS reset
│   └── webflow.css        # Webflow base styles
├── js/                     # JavaScript files
│   ├── monclair_test.js   # Main Three.js scene logic
│   ├── webflow.js         # Webflow interactions
│   └── three/             # Three.js library files
├── images/                 # Assets and textures
├── fonts/                  # Custom fonts
└── package.json           # Project configuration
```

## Getting Started

### Local Development

1. Clone the repository:
```bash
git clone <repository-url>
cd below-zero-3d-carousel
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser and navigate to `http://localhost:3000`

### Production Deployment

The project is configured for deployment on Vercel:

1. Connect your GitHub repository to Vercel
2. Vercel will automatically detect the static site configuration
3. Deploy with zero configuration required

## Controls

- **Mouse Movement**: Control camera rotation and position
- **Scroll Wheel**: Navigate between carousel rows
- **Touch**: Mobile-friendly touch controls for scrolling

## Browser Support

- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+

## Performance

- Optimized for 60fps animations
- Efficient particle systems
- Hardware-accelerated rendering
- Responsive design for all screen sizes

## License

MIT License - see LICENSE file for details
