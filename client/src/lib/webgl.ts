export interface WebGLShapeRenderer {
  gl: WebGLRenderingContext;
  program: WebGLProgram;
  cleanup: () => void;
  render: (shapes: any[], zoom?: number, panOffset?: { x: number; y: number }) => void;
  resize: (width: number, height: number) => void;
}

export function createWebGLRenderer(canvas: HTMLCanvasElement): WebGLShapeRenderer | null {
  const gl = canvas.getContext('webgl');
  if (!gl) {
    console.error('WebGL not supported');
    return null;
  }

  // Vertex shader source
  const vertexShaderSource = `
    attribute vec2 a_position;
    attribute vec3 a_color;
    uniform vec2 u_resolution;
    uniform mat3 u_transform;
    varying vec3 v_color;
    
    void main() {
      vec2 position = (u_transform * vec3(a_position, 1.0)).xy;
      vec2 zeroToOne = position / u_resolution;
      vec2 zeroToTwo = zeroToOne * 2.0;
      vec2 clipSpace = zeroToTwo - 1.0;
      gl_Position = vec4(clipSpace * vec2(1, -1), 0, 1);
      v_color = a_color;
    }
  `;

  // Fragment shader source
  const fragmentShaderSource = `
    precision mediump float;
    varying vec3 v_color;
    
    void main() {
      gl_FragColor = vec4(v_color, 1.0);
    }
  `;

  function createShader(gl: WebGLRenderingContext, type: number, source: string): WebGLShader | null {
    const shader = gl.createShader(type);
    if (!shader) return null;
    
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      console.error('Shader compilation error:', gl.getShaderInfoLog(shader));
      gl.deleteShader(shader);
      return null;
    }
    
    return shader;
  }

  function createProgram(gl: WebGLRenderingContext, vertexShader: WebGLShader, fragmentShader: WebGLShader): WebGLProgram | null {
    const program = gl.createProgram();
    if (!program) return null;
    
    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);
    gl.linkProgram(program);
    
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error('Program linking error:', gl.getProgramInfoLog(program));
      gl.deleteProgram(program);
      return null;
    }
    
    return program;
  }

  const vertexShader = createShader(gl, gl.VERTEX_SHADER, vertexShaderSource);
  const fragmentShader = createShader(gl, gl.FRAGMENT_SHADER, fragmentShaderSource);
  
  if (!vertexShader || !fragmentShader) {
    return null;
  }

  const program = createProgram(gl, vertexShader, fragmentShader);
  if (!program) {
    return null;
  }

  // Get attribute and uniform locations
  const positionLocation = gl.getAttribLocation(program, 'a_position');
  const colorLocation = gl.getAttribLocation(program, 'a_color');
  const resolutionLocation = gl.getUniformLocation(program, 'u_resolution');
  const transformLocation = gl.getUniformLocation(program, 'u_transform');

  // Create buffers
  const positionBuffer = gl.createBuffer();
  const colorBuffer = gl.createBuffer();

  function hexToRgb(hex: string): [number, number, number] {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result
      ? [
          parseInt(result[1], 16) / 255,
          parseInt(result[2], 16) / 255,
          parseInt(result[3], 16) / 255,
        ]
      : [0.5, 0.5, 0.5];
  }

  function generateCircleVertices(x: number, y: number, radius: number): number[] {
    const vertices = [x, y]; // Center
    const segments = 32;
    
    for (let i = 0; i <= segments; i++) {
      const angle = (i / segments) * Math.PI * 2;
      vertices.push(x + Math.cos(angle) * radius, y + Math.sin(angle) * radius);
    }
    
    return vertices;
  }

  function generateRectangleVertices(x: number, y: number, width: number, height: number): number[] {
    return [
      x, y,
      x + width, y,
      x, y + height,
      x, y + height,
      x + width, y,
      x + width, y + height,
    ];
  }

  function generateTriangleVertices(x: number, y: number, width: number, height: number): number[] {
    return [
      x + width / 2, y,
      x, y + height,
      x + width, y + height,
    ];
  }

  function generateBezierVertices(shape: any): number[] {
    // Default control points if not specified
    const controlPoints = shape.controlPoints || [
      { x: shape.x, y: shape.y + shape.height / 2 },
      { x: shape.x + shape.width * 0.25, y: shape.y },
      { x: shape.x + shape.width * 0.75, y: shape.y + shape.height },
      { x: shape.x + shape.width, y: shape.y + shape.height / 2 }
    ];

    const vertices = [];
    const segments = 50; // Number of line segments to approximate the curve

    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      
      // Cubic bezier curve calculation
      const invT = 1 - t;
      const invT2 = invT * invT;
      const invT3 = invT2 * invT;
      const t2 = t * t;
      const t3 = t2 * t;

      const x = invT3 * controlPoints[0].x + 
                3 * invT2 * t * controlPoints[1].x + 
                3 * invT * t2 * controlPoints[2].x + 
                t3 * controlPoints[3].x;

      const y = invT3 * controlPoints[0].y + 
                3 * invT2 * t * controlPoints[1].y + 
                3 * invT * t2 * controlPoints[2].y + 
                t3 * controlPoints[3].y;

      vertices.push(x, y);
    }

    return vertices;
  }

  function render(shapes: any[], zoom: number = 1, panOffset: { x: number; y: number } = { x: 0, y: 0 }) {
    if (!gl) return;
    
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(1.0, 1.0, 1.0, 1.0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    gl.useProgram(program);
    gl.uniform2f(resolutionLocation, canvas.width, canvas.height);
    
    // Apply zoom and pan transformation
    // Matrix format: [scaleX, 0, translateX, 0, scaleY, translateY, 0, 0, 1]
    // But WebGL expects column-major order: [scaleX, 0, 0, 0, scaleY, 0, translateX, translateY, 1]
    const transform = [zoom, 0, 0, 0, zoom, 0, panOffset.x, panOffset.y, 1];
    gl.uniformMatrix3fv(transformLocation, false, transform);

    shapes.forEach(shape => {
      let vertices: number[] = [];
      let colors: number[] = [];
      const [r, g, b] = hexToRgb(shape.color);

      switch (shape.type) {
        case 'circle':
          vertices = generateCircleVertices(shape.x + shape.width / 2, shape.y + shape.height / 2, shape.width / 2);
          colors = Array(vertices.length / 2).fill([r, g, b]).flat();
          break;
        case 'rectangle':
          vertices = generateRectangleVertices(shape.x, shape.y, shape.width, shape.height);
          colors = Array(vertices.length / 2).fill([r, g, b]).flat();
          break;
        case 'triangle':
          vertices = generateTriangleVertices(shape.x, shape.y, shape.width, shape.height);
          colors = Array(vertices.length / 2).fill([r, g, b]).flat();
          break;
        case 'bezier':
          vertices = generateBezierVertices(shape);
          colors = Array(vertices.length / 2).fill([r, g, b]).flat();
          break;
        case 'text':
          // Text will be rendered using 2D context overlay
          return;
      }

      if (vertices.length === 0) return;

      // Upload position data
      gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(positionLocation);
      gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);

      // Upload color data
      gl.bindBuffer(gl.ARRAY_BUFFER, colorBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(colors), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(colorLocation);
      gl.vertexAttribPointer(colorLocation, 3, gl.FLOAT, false, 0, 0);

      // Draw the shape
      if (shape.type === 'circle') {
        gl.drawArrays(gl.TRIANGLE_FAN, 0, vertices.length / 2);
      } else if (shape.type === 'bezier') {
        gl.drawArrays(gl.LINE_STRIP, 0, vertices.length / 2);
      } else {
        gl.drawArrays(gl.TRIANGLES, 0, vertices.length / 2);
      }
    });
  }

  function resize(width: number, height: number) {
    canvas.width = width;
    canvas.height = height;
    if (gl) {
      gl.viewport(0, 0, width, height);
    }
  }

  function cleanup() {
    if (!gl) return;
    gl.deleteProgram(program);
    gl.deleteShader(vertexShader);
    gl.deleteShader(fragmentShader);
    gl.deleteBuffer(positionBuffer);
    gl.deleteBuffer(colorBuffer);
  }

  return {
    gl,
    program,
    render,
    resize,
    cleanup,
  };
}

export function findShapeAt(shapes: any[], x: number, y: number): any | null {
  // Check from last to first (top to bottom in rendering order)
  for (let i = shapes.length - 1; i >= 0; i--) {
    const shape = shapes[i];
    
    switch (shape.type) {
      case 'circle':
        const centerX = shape.x + shape.width / 2;
        const centerY = shape.y + shape.height / 2;
        const radius = shape.width / 2;
        const distance = Math.sqrt((x - centerX) ** 2 + (y - centerY) ** 2);
        if (distance <= radius) return shape;
        break;
      case 'rectangle':
        if (x >= shape.x && x <= shape.x + shape.width &&
            y >= shape.y && y <= shape.y + shape.height) {
          return shape;
        }
        break;
      case 'triangle':
        // Simple bounding box check for triangle
        if (x >= shape.x && x <= shape.x + shape.width &&
            y >= shape.y && y <= shape.y + shape.height) {
          return shape;
        }
        break;
      case 'bezier':
        // Bounding box check for bezier curve
        if (x >= shape.x && x <= shape.x + shape.width &&
            y >= shape.y && y <= shape.y + shape.height) {
          return shape;
        }
        break;
      case 'text':
        // Bounding box check for text
        if (x >= shape.x && x <= shape.x + shape.width &&
            y >= shape.y && y <= shape.y + shape.height) {
          return shape;
        }
        break;
    }
  }
  
  return null;
}
