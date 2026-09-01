/* ==========================================================================
   LÓGICA JAVASCRIPT - CV PREMIUM FERNANDO SÁNCHEZ LUNA
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // ---------------------------------------------------------
    // 0. FORZAR SCROLL AL INICIO AL CARGAR LA PÁGINA
    // ---------------------------------------------------------
    if ('scrollRestoration' in history) {
        history.scrollRestoration = 'manual';
    }
    window.scrollTo(0, 0);
    
    // Asegurar scroll al inicio en navegadores con carga diferida
    setTimeout(() => {
        window.scrollTo(0, 0);
    }, 10);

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

        // Actualiza la paleta del fondo sin esperar otro movimiento del cursor.
        requestDottedRedraw();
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
    // 3. DOTTED SURFACE - SUPERFICIE DE DATOS CON PROFUNDIDAD SUAVE
    // ---------------------------------------------------------
    const canvas = document.getElementById('particleCanvas');
    const ctx = canvas.getContext('2d');

    const dotSettings = { spacing: 24, size: 1.15, opacity: 0.8, influence: 220 };
    let canvasWidth = 0;
    let canvasHeight = 0;
    let pointer = { x: -9999, y: -9999, active: false, strength: 0 };
    let animatedFrame = null;
    let touchFadeFrame = null;

    // Canvas nítido en pantallas de alta densidad, sin cargar librerías 3D.
    function resizeCanvas() {
        const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
        canvasWidth = window.innerWidth;
        canvasHeight = window.innerHeight;
        canvas.width = Math.round(canvasWidth * pixelRatio);
        canvas.height = Math.round(canvasHeight * pixelRatio);
        canvas.style.width = `${canvasWidth}px`;
        canvas.style.height = `${canvasHeight}px`;
        ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
        drawDottedSurface();
    }

    function drawDottedSurface() {
        if (!canvasWidth || !canvasHeight) return;

        ctx.clearRect(0, 0, canvasWidth, canvasHeight);
        const isDark = !body.classList.contains('light-theme');
        const baseColor = isDark ? [56, 214, 255] : [2, 132, 199];

        for (let y = dotSettings.spacing / 2; y < canvasHeight; y += dotSettings.spacing) {
            for (let x = dotSettings.spacing / 2; x < canvasWidth; x += dotSettings.spacing) {
                const distance = Math.hypot(x - pointer.x, y - pointer.y);
                const intensity = pointer.active
                    ? Math.max(0, 1 - distance / dotSettings.influence) * pointer.strength
                    : 0;
                const radius = dotSettings.size + intensity * 2.5;
                const alpha = (isDark ? 0.11 : 0.08) * dotSettings.opacity + intensity * 0.5;
                const offsetX = intensity * (x - pointer.x) * 0.025;
                const offsetY = intensity * (y - pointer.y) * 0.025;

                ctx.fillStyle = `rgba(${baseColor[0]}, ${baseColor[1]}, ${baseColor[2]}, ${alpha})`;
                ctx.beginPath();
                ctx.arc(x + offsetX, y + offsetY, radius, 0, Math.PI * 2);
                ctx.fill();
            }
        }
    }

    function requestDottedRedraw() {
        if (animatedFrame) return;
        animatedFrame = requestAnimationFrame(() => {
            drawDottedSurface();
            animatedFrame = null;
        });
    }

    function activateDottedSurface(clientX, clientY) {
        if (touchFadeFrame) {
            cancelAnimationFrame(touchFadeFrame);
            touchFadeFrame = null;
        }

        pointer = { x: clientX, y: clientY, active: true, strength: 1 };
        requestDottedRedraw();
    }

    function deactivateDottedSurface() {
        pointer = { ...pointer, active: false, strength: 0 };
        requestDottedRedraw();
    }

    // En pantallas táctiles conserva un breve halo al levantar el dedo.
    function fadeTouchSurface() {
        const startedAt = performance.now();
        const duration = 360;

        function fadeFrame(timestamp) {
            const progress = Math.min((timestamp - startedAt) / duration, 1);
            pointer.strength = 1 - progress;
            pointer.active = progress < 1;
            drawDottedSurface();

            if (progress < 1) {
                touchFadeFrame = requestAnimationFrame(fadeFrame);
            } else {
                touchFadeFrame = null;
            }
        }

        if (touchFadeFrame) cancelAnimationFrame(touchFadeFrame);
        touchFadeFrame = requestAnimationFrame(fadeFrame);
    }

    function handleTouchSurface(event) {
        const touch = event.touches[0];
        if (!touch) return;
        activateDottedSurface(touch.clientX, touch.clientY);
    }

    if (!prefersReducedMotion) {
        resizeCanvas();
        window.addEventListener('resize', resizeCanvas, { passive: true });
        window.addEventListener('pointermove', (event) => {
            if (event.pointerType === 'touch') return;
            activateDottedSurface(event.clientX, event.clientY);
        }, { passive: true });
        window.addEventListener('pointerleave', deactivateDottedSurface);
        window.addEventListener('touchstart', handleTouchSurface, { passive: true });
        window.addEventListener('touchmove', handleTouchSurface, { passive: true });
        window.addEventListener('touchend', (event) => {
            if (event.touches.length) {
                handleTouchSurface(event);
            } else {
                fadeTouchSurface();
            }
        }, { passive: true });
        window.addEventListener('touchcancel', deactivateDottedSurface, { passive: true });
    } else {
        canvas.style.display = 'none';
    }

    // ---------------------------------------------------------
    // 3.1 CEREBRO DIGITAL - REPRODUCCIÓN RESPONSABLE DEL VIDEO
    // ---------------------------------------------------------
    const brainFilm = document.querySelector('.brain-film');
    if (brainFilm) {
        if (prefersReducedMotion) {
            brainFilm.pause();
        } else {
            const brainObserver = new IntersectionObserver(([entry]) => {
                if (entry.isIntersecting) {
                    brainFilm.play().catch(() => undefined);
                } else {
                    brainFilm.pause();
                }
            }, { threshold: 0.12 });

            brainObserver.observe(brainFilm);
        }
    }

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
