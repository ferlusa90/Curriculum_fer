/* ==========================================================================
   LÓGICA JAVASCRIPT - CV PREMIUM FERNANDO SÁNCHEZ LUNA
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    // ---------------------------------------------------------
    // 1. TEMA DE COLOR (DARK / LIGHT MODE)
    // ---------------------------------------------------------
    const themeToggle = document.getElementById('themeToggle');
    const body = document.body;

    // Verificar si hay un tema guardado en localStorage
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'light') {
        body.classList.add('light-theme');
    } else {
        body.classList.add('dark-theme');
    }

    themeToggle.addEventListener('click', () => {
        if (body.classList.contains('light-theme')) {
            body.classList.remove('light-theme');
            body.classList.add('dark-theme');
            localStorage.setItem('theme', 'dark');
        } else {
            body.classList.remove('dark-theme');
            body.classList.add('light-theme');
            localStorage.setItem('theme', 'light');
        }
    });

    // ---------------------------------------------------------
    // 2. MENÚ MÓVIL (HAMBURGUESA)
    // ---------------------------------------------------------
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const navMenu = document.getElementById('navMenu');

    mobileMenuBtn.addEventListener('click', () => {
        mobileMenuBtn.classList.toggle('active');
        navMenu.classList.toggle('active');
    });

    // Cerrar el menú al hacer clic en un enlace
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
            mobileMenuBtn.classList.remove('active');
            navMenu.classList.remove('active');
        });
    });

    // ---------------------------------------------------------
    // 3. CANVAS DE PARTÍCULAS INTERACTIVO (EFECTO RED DE DATOS)
    // ---------------------------------------------------------
    const canvas = document.getElementById('particleCanvas');
    const ctx = canvas.getContext('2d');

    let particles = [];
    const maxParticles = 60;
    const connectionDistance = 110;
    let mouse = { x: null, y: null };

    // Redimensionar Canvas
    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Rastreo del Mouse
    window.addEventListener('mousemove', (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
    });

    window.addEventListener('mouseout', () => {
        mouse.x = null;
        mouse.y = null;
    });

    // Clase Partícula
    class Particle {
        constructor() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.vx = (Math.random() - 0.5) * 0.5; // Velocidad X
            this.vy = (Math.random() - 0.5) * 0.5; // Velocidad Y
            this.radius = Math.random() * 2 + 1;
        }

        update() {
            // Mover partícula
            this.x += this.vx;
            this.y += this.vy;

            // Rebotar en bordes
            if (this.x < 0 || this.x > canvas.width) this.vx = -this.vx;
            if (this.y < 0 || this.y > canvas.height) this.vy = -this.vy;
        }

        draw() {
            const isDark = !body.classList.contains('light-theme');
            ctx.fillStyle = isDark ? 'rgba(0, 229, 255, 0.45)' : 'rgba(2, 132, 199, 0.35)';
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    // Inicializar Partículas
    function initParticles() {
        particles = [];
        for (let i = 0; i < maxParticles; i++) {
            particles.push(new Particle());
        }
    }
    initParticles();

    // Animación
    function animateParticles() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        const isDark = !body.classList.contains('light-theme');

        particles.forEach(p => {
            p.update();
            p.draw();
        });

        // Dibujar líneas de conexión
        for (let i = 0; i < particles.length; i++) {
            for (let j = i + 1; j < particles.length; j++) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const dist = Math.sqrt(dx * dx + dy * dy);

                if (dist < connectionDistance) {
                    const alpha = (1 - dist / connectionDistance) * 0.15;
                    ctx.strokeStyle = isDark ? `rgba(0, 229, 255, ${alpha})` : `rgba(2, 132, 199, ${alpha})`;
                    ctx.lineWidth = 0.8;
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.stroke();
                }
            }

            // Conexión con el mouse
            if (mouse.x !== null && mouse.y !== null) {
                const dx = particles[i].x - mouse.x;
                const dy = particles[i].y - mouse.y;
                const dist = Math.sqrt(dx * dx + dy * dy);

                if (dist < connectionDistance + 30) {
                    const alpha = (1 - dist / (connectionDistance + 30)) * 0.25;
                    ctx.strokeStyle = isDark ? `rgba(0, 229, 255, ${alpha})` : `rgba(2, 132, 199, ${alpha})`;
                    ctx.lineWidth = 1;
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(mouse.x, mouse.y);
                    ctx.stroke();
                }
            }
        }

        requestAnimationFrame(animateParticles);
    }
    animateParticles();

    // ---------------------------------------------------------
    // 4. ANIMACIÓN DE BARRAS DE HABILIDAD AL HACER SCROLL
    // ---------------------------------------------------------
    const skillsSection = document.getElementById('habilidades');
    const progressBars = document.querySelectorAll('.skill-progress');
    let animated = false;

    function checkScroll() {
        if (!skillsSection) return;
        const rect = skillsSection.getBoundingClientRect();
        const triggerPos = window.innerHeight * 0.85;

        if (rect.top < triggerPos && !animated) {
            progressBars.forEach(bar => {
                const targetWidth = bar.parentElement.previousElementSibling.querySelector('.skill-percent').textContent;
                // Encontrar el valor numérico
                let widthValue = '90%';
                if (targetWidth.includes('Experto')) widthValue = '95%';
                else if (targetWidth.includes('Avanzado')) widthValue = '88%';
                else if (targetWidth.includes('Intermedio-Avanzado')) widthValue = '80%';
                else widthValue = '75%';
                
                // Aplicar el ancho real a la barra de progreso
                const customWidth = bar.style.width; 
                bar.style.width = '0%';
                setTimeout(() => {
                    bar.style.transition = 'width 1.5s cubic-bezier(0.1, 0.8, 0.3, 1)';
                    bar.style.width = bar.dataset.targetWidth || customWidth;
                }, 100);
            });
            animated = true;
        }
    }

    // Almacenar el ancho original
    progressBars.forEach(bar => {
        bar.dataset.targetWidth = bar.style.width;
        bar.style.width = '0%';
    });

    window.addEventListener('scroll', checkScroll);
    // Ejecutar una vez al inicio por si ya está visible
    checkScroll();

    // ---------------------------------------------------------
    // 5. CAMBIO DE TABS EN LÍNEA DE TIEMPO
    // ---------------------------------------------------------
    const tabBtns = document.querySelectorAll('.tab-btn');
    const timelines = document.querySelectorAll('.timeline-container');

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetTab = btn.dataset.tab;

            // Desactivar botones y activar el actual
            tabBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            // Ocultar líneas de tiempo y mostrar la actual
            timelines.forEach(t => {
                t.classList.remove('active');
                if (t.id === `timeline-${targetTab}`) {
                    t.classList.add('active');
                }
            });
        });
    });

    // ---------------------------------------------------------
    // 6. DETALLES EXTENDIBLES EN TARJETAS DE PROYECTOS
    // ---------------------------------------------------------
    const toggleDetailBtns = document.querySelectorAll('.btn-toggle-details');

    toggleDetailBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetId = btn.dataset.target;
            const panel = document.getElementById(targetId);

            if (panel.classList.contains('active')) {
                panel.classList.remove('active');
                btn.textContent = 'Ver Detalles';
            } else {
                // Cerrar otros paneles primero (opcional, para limpieza visual)
                document.querySelectorAll('.project-detail-panel').forEach(p => p.classList.remove('active'));
                document.querySelectorAll('.btn-toggle-details').forEach(b => b.textContent = 'Ver Detalles');
                
                panel.classList.add('active');
                btn.textContent = 'Ocultar Detalles';
            }
        });
    });

    // ---------------------------------------------------------
    // 7. GENERADOR DE CÓDIGO QR DINÁMICO
    // ---------------------------------------------------------
    const qrContainer = document.getElementById('qrcode');
    const qrUrlText = document.getElementById('qrUrlText');
    const downloadQrBtn = document.getElementById('downloadQrBtn');

    // Obtener la URL actual (se adapta automáticamente al localhost o a la URL de Vercel)
    let currentUrl = window.location.href;
    
    // Si estamos localmente cargando un archivo file://, mostramos una URL por defecto para simular
    if (currentUrl.startsWith('file:///')) {
        currentUrl = 'https://fernando-sanchez-cv.vercel.app';
    }

    qrUrlText.textContent = currentUrl;

    // Generar el Código QR usando la librería qrcode.js
    let qrcodeInstance = null;
    if (typeof QRCode !== 'undefined') {
        qrcodeInstance = new QRCode(qrContainer, {
            text: currentUrl,
            width: 160,
            height: 160,
            colorDark: "#0f172a",
            colorLight: "#ffffff",
            correctLevel: QRCode.CorrectLevel.H
        });
    }

    // Funcionalidad para descargar el QR generado
    downloadQrBtn.addEventListener('click', () => {
        // Encontrar el canvas o la imagen generada por qrcode.js
        const qrCanvas = qrContainer.querySelector('canvas');
        const qrImg = qrContainer.querySelector('img');

        if (qrCanvas) {
            // Si generó un canvas
            const dataUrl = qrCanvas.toDataURL("image/png");
            triggerDownload(dataUrl, 'QR_CV_Fernando_Sanchez.png');
        } else if (qrImg && qrImg.src) {
            // Si generó una imagen
            triggerDownload(qrImg.src, 'QR_CV_Fernando_Sanchez.png');
        } else {
            alert('El código QR aún no se ha renderizado. Inténtalo de nuevo.');
        }
    });

    function triggerDownload(url, filename) {
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

    // ---------------------------------------------------------
    // 8. SIMULADOR DE WHATSAPP RÁPIDO
    // ---------------------------------------------------------
    const sendWhatsappBtn = document.getElementById('sendWhatsappBtn');
    const senderNameInput = document.getElementById('senderName');
    const senderMsgInput = document.getElementById('senderMsg');

    sendWhatsappBtn.addEventListener('click', () => {
        const name = senderNameInput.value.trim() || 'Un Reclutador';
        const msg = senderMsgInput.value.trim() || 'Hola Fernando, he visto tu CV virtual y me gustaría que conversemos sobre una propuesta...';

        const whatsappNumber = '543855995145';
        const fullMessage = `Hola Fernando, mi nombre/empresa es: *${name}*.\n\n${msg}`;
        const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(fullMessage)}`;

        // Abrir enlace en nueva pestaña
        window.open(whatsappUrl, '_blank');
    });

    // ---------------------------------------------------------
    // 8.5. PLAYGROUND INTERACTIVO DE DATOS (DASHBOARD)
    // ---------------------------------------------------------
    const modelSelect = document.getElementById('modelSelect');
    const metricAcc = document.getElementById('metric-acc');
    const metricF1 = document.getElementById('metric-f1');
    const lossCurve = document.getElementById('lossCurve');
    
    const hm2 = document.getElementById('hm-2');
    const hm3 = document.getElementById('hm-3');
    const hm4 = document.getElementById('hm-4');
    const hm6 = document.getElementById('hm-6');
    const hm7 = document.getElementById('hm-7');
    const hm8 = document.getElementById('hm-8');

    if (modelSelect) {
        modelSelect.addEventListener('change', (e) => {
            const model = e.target.value;
            const primaryColorVar = '--accent-rgb';
            const secondaryColorVar = '--coral-rgb';

            if (model === 'rf') {
                metricAcc.textContent = '92.4%';
                metricF1.textContent = '91.8%';
                lossCurve.setAttribute('d', 'M30,120 Q80,70 130,40 T280,25');
                
                updateHeatmapCell(hm2, 0.45, primaryColorVar);
                updateHeatmapCell(hm4, 0.45, primaryColorVar);
                updateHeatmapCell(hm3, -0.12, primaryColorVar);
                updateHeatmapCell(hm7, -0.12, primaryColorVar);
                updateHeatmapCell(hm6, 0.35, secondaryColorVar);
                updateHeatmapCell(hm8, 0.35, secondaryColorVar);
            } else if (model === 'xgb') {
                metricAcc.textContent = '95.1%';
                metricF1.textContent = '94.7%';
                lossCurve.setAttribute('d', 'M30,120 Q80,45 130,22 T280,12');

                updateHeatmapCell(hm2, 0.48, primaryColorVar);
                updateHeatmapCell(hm4, 0.48, primaryColorVar);
                updateHeatmapCell(hm3, -0.08, primaryColorVar);
                updateHeatmapCell(hm7, -0.08, primaryColorVar);
                updateHeatmapCell(hm6, 0.39, secondaryColorVar);
                updateHeatmapCell(hm8, 0.39, secondaryColorVar);
            } else if (model === 'lr') {
                metricAcc.textContent = '87.2%';
                metricF1.textContent = '86.5%';
                lossCurve.setAttribute('d', 'M30,120 Q100,90 180,65 T280,48');

                updateHeatmapCell(hm2, 0.38, primaryColorVar);
                updateHeatmapCell(hm4, 0.38, primaryColorVar);
                updateHeatmapCell(hm3, -0.20, primaryColorVar);
                updateHeatmapCell(hm7, -0.20, primaryColorVar);
                updateHeatmapCell(hm6, 0.22, secondaryColorVar);
                updateHeatmapCell(hm8, 0.22, secondaryColorVar);
            }
        });
    }

    function updateHeatmapCell(element, value, rgbVar) {
        if (!element) return;
        element.textContent = value >= 0 ? `${value.toFixed(2)}` : `${value.toFixed(2)}`;
        const opacity = Math.abs(value);
        element.style.backgroundColor = `rgba(var(${rgbVar}), ${opacity})`;
        
        // Color de texto contrastante
        if (opacity > 0.6) {
            element.style.color = '#080c16';
        } else {
            element.style.color = 'var(--text-primary)';
        }
    }

    // ---------------------------------------------------------
    // 9. BOTÓN VOLVER ARRIBA (BACK TO TOP)
    // ---------------------------------------------------------
    const backToTopBtn = document.querySelector('.back-to-top');

    window.addEventListener('scroll', () => {
        if (window.scrollY > 500) {
            backToTopBtn.style.display = 'flex';
            // Forzar opacidad/visibilidad con delay
            setTimeout(() => {
                backToTopBtn.style.opacity = '1';
                backToTopBtn.style.pointerEvents = 'auto';
            }, 50);
        } else {
            backToTopBtn.style.opacity = '0';
            backToTopBtn.style.pointerEvents = 'none';
        }
    });

    // Inicialmente ocultar
    backToTopBtn.style.opacity = '0';
    backToTopBtn.style.pointerEvents = 'none';
});
