// Basic Three.js implementation for our needs
window.THREE = {
  // Core classes
  Scene: function() {
    this.children = [];
    this.background = null;
    this.add = function(object) {
      this.children.push(object);
      console.log('Added object to scene');
      return this;
    };
    return this;
  },

  PerspectiveCamera: function(fov, aspect, near, far) {
    this.fov = fov || 75;
    this.aspect = aspect || 1;
    this.near = near || 0.1;
    this.far = far || 1000;
    this.position = { x: 0, y: 0, z: 0 };
    this.updateProjectionMatrix = function() {
      console.log('Camera projection matrix updated');
      return this;
    };
    return this;
  },

  WebGLRenderer: function(parameters) {
    this.domElement = document.createElement('canvas');
    this.domElement.style.width = '100%';
    this.domElement.style.height = '100%';
    this.domElement.style.display = 'block';
    this.domElement.style.backgroundColor = '#4287f5'; // Bright blue background

    // Add a visible border to help see the canvas
    this.domElement.style.border = '2px solid red';

    this.setSize = function(width, height) {
      this.domElement.width = width;
      this.domElement.height = height;
      console.log('Renderer size set to', width, 'x', height);
      return this;
    };

    this.setClearColor = function(color, opacity) {
      this.domElement.style.backgroundColor = '#' + color.toString(16).padStart(6, '0');
      console.log('Clear color set to', '#' + color.toString(16).padStart(6, '0'));
      return this;
    };

    this.render = function(scene, camera) {
      console.log('Rendering scene with', scene.children.length, 'objects');

      // Draw something visible on the canvas to confirm it's working
      const ctx = this.domElement.getContext('2d');
      if (ctx) {
        // Clear the canvas
        ctx.fillStyle = this.domElement.style.backgroundColor;
        ctx.fillRect(0, 0, this.domElement.width, this.domElement.height);

        // Draw a grid
        ctx.strokeStyle = 'white';
        ctx.lineWidth = 1;
        const gridSize = 50;
        for (let x = 0; x < this.domElement.width; x += gridSize) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, this.domElement.height);
          ctx.stroke();
        }
        for (let y = 0; y < this.domElement.height; y += gridSize) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(this.domElement.width, y);
          ctx.stroke();
        }

        // Draw each object in the scene as a simple representation
        scene.children.forEach((object, index) => {
          if (object.type === 'Mesh') {
            // Convert 3D position to 2D screen position (very simplified)
            const centerX = this.domElement.width / 2;
            const centerY = this.domElement.height / 2;
            const scale = 50; // Scale factor

            const x = centerX + (object.position.x * scale);
            const y = centerY - (object.position.y * scale); // Y is inverted in 2D canvas

            // Draw the object
            ctx.fillStyle = '#FFFF00'; // Yellow

            if (object.geometry.type === 'BoxGeometry') {
              const width = object.geometry.parameters.width * scale || 20;
              const height = object.geometry.parameters.height * scale || 20;
              ctx.fillRect(x - width/2, y - height/2, width, height);
            } else if (object.geometry.type === 'PlaneGeometry') {
              const width = object.geometry.parameters.width * scale || 20;
              const height = object.geometry.parameters.height * scale || 20;
              ctx.fillRect(x - width/2, y - height/2, width, height);
            } else {
              // Default: draw a circle
              ctx.beginPath();
              ctx.arc(x, y, 10, 0, Math.PI * 2);
              ctx.fill();
            }

            // Label the object
            ctx.fillStyle = 'white';
            ctx.font = '12px Arial';
            ctx.fillText('Object ' + index, x + 15, y);
          }
        });
      }

      return this;
    };

    return this;
  },

  // Geometries
  BoxGeometry: function(width, height, depth) {
    this.type = 'BoxGeometry';
    this.parameters = {
      width: width || 1,
      height: height || 1,
      depth: depth || 1
    };
    return this;
  },

  PlaneGeometry: function(width, height) {
    this.type = 'PlaneGeometry';
    this.parameters = {
      width: width || 1,
      height: height || 1
    };
    return this;
  },

  // Materials
  MeshBasicMaterial: function(parameters) {
    this.type = 'MeshBasicMaterial';
    this.color = parameters && parameters.color !== undefined ? parameters.color : 0xffffff;
    this.transparent = parameters && parameters.transparent !== undefined ? parameters.transparent : false;
    this.opacity = parameters && parameters.opacity !== undefined ? parameters.opacity : 1.0;
    return this;
  },

  MeshStandardMaterial: function(parameters) {
    this.type = 'MeshStandardMaterial';
    this.color = parameters && parameters.color !== undefined ? parameters.color : 0xffffff;
    this.set = function(color) {
      this.color = color;
      return this;
    };
    return this;
  },

  // Lights
  AmbientLight: function(color, intensity) {
    this.type = 'AmbientLight';
    this.color = color || 0xffffff;
    this.intensity = intensity || 1;
    return this;
  },

  PointLight: function(color, intensity, distance) {
    this.type = 'PointLight';
    this.color = color || 0xffffff;
    this.intensity = intensity || 1;
    this.distance = distance || 0;
    this.position = { x: 0, y: 0, z: 0 };
    this.set = function(x, y, z) {
      this.position.x = x;
      this.position.y = y;
      this.position.z = z;
      return this;
    };
    return this;
  },

  // Objects
  Mesh: function(geometry, material) {
    this.type = 'Mesh';
    this.geometry = geometry;
    this.material = material;
    this.position = { x: 0, y: 0, z: 0 };
    this.set = function(x, y, z) {
      this.position.x = x;
      this.position.y = y;
      this.position.z = z;
      return this;
    };
    return this;
  },

  // Color
  Color: function(hex) {
    this.hex = hex;
    return this;
  },

  // Controls
  OrbitControls: function(camera, domElement) {
    this.camera = camera;
    this.domElement = domElement;
    this.enableDamping = false;
    this.dampingFactor = 0.05;
    this.enabled = true;
    this.update = function() {
      return true;
    };
    return this;
  },

  // Loaders
  FontLoader: function() {
    this.load = function(url, onLoad) {
      const font = {
        generateShapes: function(text, size) {
          return [];
        }
      };
      if (onLoad) setTimeout(function() { onLoad(font); }, 100);
      return this;
    };
    return this;
  },

  // Geometries
  TextGeometry: function(text, parameters) {
    const geometry = new THREE.BoxGeometry(text.length * 0.5, 1, 0.1);
    this.type = 'TextGeometry';
    this.parameters = parameters;
    for (const prop in geometry) {
      if (geometry.hasOwnProperty(prop)) this[prop] = geometry[prop];
    }
    return this;
  }
};

console.log('Basic Three.js implementation loaded successfully!');
