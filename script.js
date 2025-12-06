const heights = [1, 8, 6, 2, 5, 4, 8, 3, 7];
        const containerWidth = 800;
        const padding = 40; // Side padding of container
        const availableWidth = containerWidth - (padding * 2);
        
        // State
        let left = 0;
        let right = heights.length - 1;
        let maxArea = 0;
        let step = 0; // 0: Calculate, 1: Move
        let isFinished = false;

        // DOM Elements
        const container = document.getElementById('chart-container');
        const waterFill = document.getElementById('water-fill');
        const ptrLeft = document.getElementById('pointer-left');
        const ptrRight = document.getElementById('pointer-right');
        const explText = document.getElementById('expl-text');
        
        // Stats
        const sWidth = document.getElementById('stat-width');
        const sHeight = document.getElementById('stat-height');
        const sArea = document.getElementById('stat-area');
        const sMax = document.getElementById('stat-max');
        const btnNext = document.getElementById('btn-next');

        // Setup
        function init() {
            // clear existing bars except water
            const bars = document.querySelectorAll('.bar');
            bars.forEach(b => b.remove());

            // Create bars
            heights.forEach((h, index) => {
                const bar = document.createElement('div');
                bar.className = 'bar';
                bar.style.height = (h * 30) + 'px'; // Scale height for visual
                bar.innerHTML = `<span>${h}</span>`;
                bar.id = `bar-${index}`;
                container.appendChild(bar);
            });

            // Position Pointers initially
            updatePointerVisuals(0); // Instant update
        }

        function getBarPosition(index) {
            const bar = document.getElementById(`bar-${index}`);
            return bar.offsetLeft + (bar.offsetWidth / 2);
        }

        function updatePointerVisuals(duration = 0.5) {
            const lPos = getBarPosition(left);
            const rPos = getBarPosition(right);

            // Animate pointers using GSAP
            gsap.to(ptrLeft, { left: lPos - 10, duration: duration, ease: "power2.out" }); // -10 to center
            gsap.to(ptrRight, { left: rPos - 10, duration: duration, ease: "power2.out" });
        }

        function nextStep() {
            if (isFinished) return;

            if (step === 0) {
                // PHASE 1: CALCULATE AREA
                const hLeft = heights[left];
                const hRight = heights[right];
                const width = right - left;
                const minHeight = Math.min(hLeft, hRight);
                const currentArea = width * minHeight;

                // Highlight bars being compared
                document.getElementById(`bar-${left}`).style.backgroundColor = '#64748b';
                document.getElementById(`bar-${right}`).style.backgroundColor = '#64748b';

                // Visualize Water
                const lBar = document.getElementById(`bar-${left}`);
                const rBar = document.getElementById(`bar-${right}`);
                
                // Get exact positions for water div
                const leftEdge = lBar.offsetLeft;
                const rightEdge = rBar.offsetLeft + rBar.offsetWidth;
                const waterWidth = rightEdge - leftEdge;
                
                waterFill.style.display = 'block';
                waterFill.style.left = leftEdge + 'px';
                waterFill.style.width = waterWidth + 'px';
                
                // Animate water rising
                gsap.fromTo(waterFill, 
                    { height: 0 }, 
                    { height: (minHeight * 30) + 'px', duration: 0.5, ease: "bounce.out" }
                );

                // Update Stats
                sWidth.innerText = width;
                sHeight.innerText = minHeight;
                sArea.innerText = currentArea;

                // Update Max logic
                if (currentArea > maxArea) {
                    maxArea = currentArea;
                    sMax.innerText = maxArea;
                    explText.innerHTML = `Area = ${width} (width) × ${minHeight} (shorter height) = <strong>${currentArea}</strong>.<br>New Maximum found!`;
                    // Flash max area
                    gsap.from(sMax, { scale: 1.5, color: "#00ff00", duration: 0.3 });
                } else {
                    explText.innerHTML = `Area = ${width} (width) × ${minHeight} (shorter height) = <strong>${currentArea}</strong>.<br>Not bigger than current max (${maxArea}).`;
                }

                step = 1; // Next click will move pointers
                btnNext.innerText = "Move Pointer";

            } else {
                // PHASE 2: MOVE POINTERS
                waterFill.style.display = 'none'; // Hide water
                
                // Reset bar colors
                document.getElementById(`bar-${left}`).style.backgroundColor = '#cbd5e1';
                document.getElementById(`bar-${right}`).style.backgroundColor = '#cbd5e1';

                const hLeft = heights[left];
                const hRight = heights[right];

                if (hLeft < hRight) {
                    explText.innerHTML = `Left height (${hLeft}) is smaller than Right (${hRight}).<br>We move <strong>Left</strong> to try and find a taller bar.`;
                    left++;
                } else {
                    explText.innerHTML = `Right height (${hRight}) is smaller or equal to Left (${hLeft}).<br>We move <strong>Right</strong> to try and find a taller bar.`;
                    right--;
                }

                updatePointerVisuals();

                // Check termination
                if (left >= right) {
                    isFinished = true;
                    btnNext.innerText = "Finished";
                    btnNext.disabled = true;
                    explText.innerHTML = `<strong>Finished!</strong> The pointers have met.<br>The Max Area is <strong>${maxArea}</strong>.`;
                } else {
                    step = 0;
                    btnNext.innerText = "Calculate Area";
                }
            }
        }

        function resetSim() {
            left = 0;
            right = heights.length - 1;
            maxArea = 0;
            step = 0;
            isFinished = false;
            
            sMax.innerText = 0;
            sArea.innerText = 0;
            sWidth.innerText = 0;
            sHeight.innerText = 0;
            explText.innerText = 'Click "Next Step" to start.';
            btnNext.innerText = "Next Step";
            btnNext.disabled = false;
            
            waterFill.style.display = 'none';
            document.querySelectorAll('.bar').forEach(b => b.style.backgroundColor = '#cbd5e1');
            
            updatePointerVisuals(1);
        }

        // Run
        init();