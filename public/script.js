document.addEventListener("DOMContentLoaded", () => {
    
    // Intersection Observer for Section Reveals
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.2
    };

    const sectionObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                
                // Trigger specific animations based on ID
                if(entry.target.parentElement && entry.target.parentElement.id) {
                    triggerSpecificAnimations(entry.target.parentElement.id);
                }
            }
        });
    }, observerOptions);

    const contents = document.querySelectorAll('.content');
    contents.forEach(content => {
        sectionObserver.observe(content);
    });

    function triggerSpecificAnimations(sectionId) {
        if (sectionId === 'hardware') {
            const explodedView = document.querySelector('.exploded-view');
            if(explodedView) explodedView.classList.add('active');
        }
        
        if (sectionId === 'data-flow') {
            animateDataFlow();
        }

        if (sectionId === 'ai') {
            const neuralNet = document.querySelector('.neural-net');
            if(neuralNet) neuralNet.classList.add('active');
        }

        if (sectionId === 'alert') {
            const radar = document.querySelector('.radar');
            if(radar) radar.classList.add('active');
        }

        if (sectionId === 'app-showcase') {
            startCanvasAnimation();
        }
    }

    let isDataFlowAnimated = false;
    function animateDataFlow() {
        if (isDataFlowAnimated) return;
        isDataFlowAnimated = true;

        const lines = document.querySelectorAll('.line');
        const nodes = document.querySelectorAll('.step');
        
        let delay = 0;
        nodes.forEach((node, i) => {
            setTimeout(() => {
                node.classList.add('active');
                if (lines[i]) {
                    lines[i].classList.add('active');
                }
            }, delay);
            delay += 600; // 600ms between each node activation
        });
    }

    // Canvas logic for the airflow graph UI
    let isCanvasAnimated = false;
    function startCanvasAnimation() {
        if (isCanvasAnimated) return;
        isCanvasAnimated = true;

        const canvas = document.getElementById('airflowCanvas');
        if(!canvas) return;
        const ctx = canvas.getContext('2d');
        
        // Resize canvas to match container
        const resizeCanvas = () => {
            const container = canvas.parentElement;
            canvas.width = container.clientWidth;
            canvas.height = container.clientHeight;
        };
        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);

        let points = [];
        let x = 0;
        let time = 0;

        function drawGraph() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            
            // Generate flow pattern with simulate breathing (peaks and valleys)
            // combination of low frequency sine for breaths, and high frequency noise
            let y = canvas.height / 2;
            let breathingCycle = Math.sin(time * 0.05); // -1 to 1
            
            // When taking a breath, there's a large peak, followed by pause
            if (breathingCycle > 0) {
                y -= Math.pow(breathingCycle, 2) * (canvas.height * 0.4); 
            } else {
                y += Math.abs(breathingCycle) * (canvas.height * 0.1); // shallow exhale
            }
            
            // Add some noise
            y += (Math.random() * 8 - 4);

            points.push({ x: x, y: y });

            if (points.length > canvas.width / 3) {
                points.shift();
            }

            ctx.beginPath();
            if(points.length > 0) ctx.moveTo(0, points[0].y);
            
            for (let i = 0; i < points.length; i++) {
                // scale x back to fit the shifting array
                let pointX = i * 3;
                ctx.lineTo(pointX, points[i].y);
            }

            ctx.strokeStyle = '#00f0ff';
            ctx.lineWidth = 3;
            ctx.lineJoin = 'round';
            ctx.shadowColor = '#00f0ff';
            ctx.shadowBlur = 10;
            ctx.stroke();

            // Gradient Fill under the line
            if(points.length > 0) {
                ctx.lineTo((points.length - 1) * 3, canvas.height);
                ctx.lineTo(0, canvas.height);
                ctx.closePath();
                
                let gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
                gradient.addColorStop(0, 'rgba(0, 240, 255, 0.4)');
                gradient.addColorStop(1, 'rgba(0, 240, 255, 0)');
                
                ctx.fillStyle = gradient;
                ctx.fill();
            }

            x += 1;
            time += 1;
            requestAnimationFrame(drawGraph);
        }

        drawGraph();
    }

    // --- Scroll-based Canvas Animation ---
    const canvas = document.getElementById("hero-canvas");
    if (canvas) {
        const context = canvas.getContext("2d");
        const frameCount = 240;
        
        const currentFrame = index => (
            `assets/herosection/ezgif-frame-${index.toString().padStart(3, '0')}.png`
        );
        
        const images = [];
        const hwScrollAnimNode = document.getElementById("hardware-scroll-anim");
        
        const img = new Image();
        img.src = currentFrame(1);
        img.onload = () => {
            canvas.width = canvas.parentElement.clientWidth;
            canvas.height = canvas.parentElement.clientHeight;
            drawImageCover(context, img, canvas.width, canvas.height);
            preloadImages();
        };

        function preloadImages() {
            for (let i = 1; i <= frameCount; i++) {
                const imgObj = new Image();
                imgObj.src = currentFrame(i);
                images.push(imgObj);
            }
        }
        
        function drawImageCover(ctx, image, canvasWidth, canvasHeight) {
            ctx.clearRect(0, 0, canvasWidth, canvasHeight);
            
            // Crop out the right 15% of the image to securely remove the watermark text
            const srcWidth = image.width * 0.85; 
            const srcHeight = image.height;
            
            const scale = Math.min(canvasWidth / srcWidth, canvasHeight / srcHeight);
            const dw = srcWidth * scale;
            const dh = srcHeight * scale;
            
            // Re-center perfectly without the 15% right edge
            const x = (canvasWidth / 2) - (dw / 2);
            const y = (canvasHeight / 2) - (dh / 2);
            
            ctx.drawImage(image, 0, 0, srcWidth, srcHeight, x, y, dw, dh);
        }

        let currentRenderedFrame = 0;
        let currentProgress = 0;
        let isPlaying = false;
        let animationStartTime = 0;
        const animationDuration = 16000; // 16 seconds for slower, readable playback

        function updateCanvas(timestamp) {
            if (!isPlaying) {
                requestAnimationFrame(updateCanvas);
                return;
            }
            
            if (!animationStartTime) animationStartTime = timestamp;
            const elapsed = timestamp - animationStartTime;
            
            // Calculate progress (0 to 1) ping-pong loop
            let rawProgress = (elapsed % animationDuration) / animationDuration;
            
            // Smooth easing for progress to avoid harsh loops (sine wave ping-pong)
            currentProgress = (Math.sin(rawProgress * Math.PI * 2 - Math.PI/2) + 1) / 2;
            
            currentRenderedFrame = currentProgress * (frameCount - 1);
            const frameIndex = Math.floor(currentRenderedFrame);
            
            // Render canvas
            if (images[frameIndex] && images[frameIndex].complete) {
                const cw = canvas.parentElement.clientWidth;
                const ch = canvas.parentElement.clientHeight;
                if(canvas.width !== cw || canvas.height !== ch) {
                    canvas.width = cw;
                    canvas.height = ch;
                }
                drawImageCover(context, images[frameIndex], canvas.width, canvas.height);
            }
            
            // Fade out the overlay cleanly after the first second
            const canvasOverlay = document.getElementById('canvas-overlay');
            if(canvasOverlay) {
                const introPhase = Math.min(1, elapsed / 1500);
                canvasOverlay.style.opacity = Math.max(0, 1 - introPhase);
            }

            handleOverlays(currentProgress);
            
            requestAnimationFrame(updateCanvas);
        }
        requestAnimationFrame(updateCanvas);

        // trigger when scrolled into view
        const animObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if(entry.isIntersecting) {
                    isPlaying = true;
                    if(!animationStartTime) animationStartTime = performance.now();
                } else {
                    isPlaying = false;
                }
            });
        }, { threshold: 0.2 });
        
        if(hwScrollAnimNode) {
            animObserver.observe(hwScrollAnimNode);
        }
        
        function handleOverlays(progress) {
            const overlays = document.querySelectorAll('.overlay-text');
            overlays.forEach(overlay => overlay.classList.remove('visible'));
            
            if (progress > 0.05 && progress <= 0.25) {
                document.querySelector('.overlay-1')?.classList.add('visible');
            } else if (progress > 0.25 && progress <= 0.50) {
                document.querySelector('.overlay-2')?.classList.add('visible');
            } else if (progress > 0.50 && progress <= 0.75) {
                document.querySelector('.overlay-3')?.classList.add('visible');
            } else if (progress > 0.75 && progress <= 1.05) {
                document.querySelector('.overlay-4')?.classList.add('visible');
            }
        }
    }
});

