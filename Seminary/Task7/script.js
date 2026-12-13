const canvas = document.getElementById('canvas');
        const ctx = canvas.getContext('2d');

        const colorPicker = document.getElementById('colorPicker');
        const thicknessInput = document.getElementById('thickness');
        const thicknessValue = document.getElementById('thicknessValue');
        const toolButtons = document.querySelectorAll('.tool-btn');
        const clearBtn = document.getElementById('clearBtn');
        const saveBtn = document.getElementById('saveBtn');

        let isDrawing = false;
        let currentTool = 'brush';
        let startX = 0;
        let startY = 0;
        let lastX = 0;
        let lastY = 0;
        let snapshot = null;

        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = colorPicker.value;
        ctx.lineWidth = thicknessInput.value;

        function getMousePos(e) {
            const rect = canvas.getBoundingClientRect();
            return {
                x: e.clientX - rect.left,
                y: e.clientY - rect.top
            };
        }

        toolButtons.forEach((btn) => {
            btn.addEventListener('click', () => {
                toolButtons.forEach((b) => b.classList.remove('active'));
                btn.classList.add('active');
                currentTool = btn.dataset.tool;
            });
        });

        thicknessInput.addEventListener('input', () => {
            thicknessValue.textContent = thicknessInput.value;
        });

        canvas.addEventListener('mousedown', (e) => {
            if (e.button !== 0) return;

            isDrawing = true;
            const pos = getMousePos(e);
            startX = pos.x;
            startY = pos.y;
            lastX = pos.x;
            lastY = pos.y;

            ctx.strokeStyle = colorPicker.value;
            ctx.lineWidth = thicknessInput.value;

            if (currentTool === 'eraser') {
                ctx.globalCompositeOperation = 'destination-out';
            } else {
                ctx.globalCompositeOperation = 'source-over';
            }

            if (currentTool === 'brush' || currentTool === 'eraser') {
                ctx.beginPath();
                ctx.moveTo(lastX, lastY);
                ctx.lineTo(pos.x, pos.y);
                ctx.stroke();
            } else if (currentTool === 'rect' || currentTool === 'circle') {
                snapshot = ctx.getImageData(0, 0, canvas.width, canvas.height);
            }
        });

        canvas.addEventListener('mousemove', (e) => {
            if (!isDrawing) return;

            const pos = getMousePos(e);

            if (currentTool === 'brush' || currentTool === 'eraser') {
                ctx.beginPath();
                ctx.moveTo(lastX, lastY);
                ctx.lineTo(pos.x, pos.y);
                ctx.stroke();
                lastX = pos.x;
                lastY = pos.y;
            } else if (currentTool === 'rect') {
                ctx.putImageData(snapshot, 0, 0);
                ctx.strokeRect(startX, startY, pos.x - startX, pos.y - startY);
            } else if (currentTool === 'circle') {
                ctx.putImageData(snapshot, 0, 0);
                const cx = (startX + pos.x) / 2;
                const cy = (startY + pos.y) / 2;
                const rx = Math.abs(pos.x - startX) / 2;
                const ry = Math.abs(pos.y - startY) / 2;
                ctx.beginPath();
                ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
                ctx.stroke();
            }
        });

        function stopDrawing() {
            isDrawing = false;
            ctx.globalCompositeOperation = 'source-over';
        }

        canvas.addEventListener('mouseup', stopDrawing);
        canvas.addEventListener('mouseleave', stopDrawing);

        clearBtn.addEventListener('click', () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
        });

        saveBtn.addEventListener('click', () => {
            const tempCanvas = document.createElement('canvas');
            tempCanvas.width = canvas.width;
            tempCanvas.height = canvas.height;
            const tempCtx = tempCanvas.getContext('2d');
            tempCtx.fillStyle = '#ffffff';
            tempCtx.fillRect(0, 0, tempCanvas.width, tempCanvas.height);
            tempCtx.drawImage(canvas, 0, 0);

            const dataURL = tempCanvas.toDataURL('image/png');
            const link = document.createElement('a');
            link.download = 'my-drawing.png';
            link.href = dataURL;
            link.click();
        });