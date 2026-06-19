/* -------------------------------------------------------------
   Lógica de Interacción - Tarjeta Digital Profesional
   ------------------------------------------------------------- */

document.addEventListener('DOMContentLoaded', () => {
    // Configuración de Datos de Contacto
    const contactData = {
        name: 'María del Rosario Ruiz Rodríguez',
        firstName: 'María del Rosario',
        lastName: 'Ruiz Rodríguez',
        title: 'Administrativa',
        phone: '+34691191913',
        phoneDisplay: '691 191 913',
        location: 'Sevilla, España',
        email: 'charuirod@gmail.com',
        linkedin: 'https://www.linkedin.com/in/chari-ruiz-3b238a415/',
        instagram: 'https://www.instagram.com/charuirod/',
        whatsapp: 'https://wa.me/34691191913',
        note: 'Administrativa con amplia experiencia en gestión administrativa, atención al cliente, organización documental y soporte a la gestión empresarial.'
    };

    // Referencias del DOM
    const btnVCard = document.getElementById('btnVCard');
    const btnQR = document.getElementById('btnQR');
    const qrModal = document.getElementById('qrModal');
    const btnCloseModal = document.getElementById('btnCloseModal');
    const qrImage = document.getElementById('qrImage');
    const qrUrlText = document.getElementById('qrUrlText');

    /* ==========================================
       1. GENERACIÓN Y DESCARGA DE vCARD (.vcf)
       ========================================== */
    btnVCard.addEventListener('click', () => {
        // Estructura del estándar vCard 3.0
        const vcardString = [
            'BEGIN:VCARD',
            'VERSION:3.0',
            `FN;CHARSET=UTF-8:${contactData.name}`,
            `N;CHARSET=UTF-8:${contactData.lastName};${contactData.firstName};;;`,
            `TITLE;CHARSET=UTF-8:${contactData.title}`,
            `ORG;CHARSET=UTF-8:${contactData.title}`,
            `TEL;TYPE=CELL,VOICE:${contactData.phone}`,
            `EMAIL;TYPE=INTERNET:${contactData.email}`,
            `URL;TYPE=WORK:${contactData.linkedin}`,
            `ADR;TYPE=PARCEL,POSTAL;CHARSET=UTF-8:;;Sevilla;Sevilla;;España`,
            `NOTE;CHARSET=UTF-8:${contactData.note.replace(/\n/g, ' ')}`,
            'END:VCARD'
        ].join('\r\n');

        // Crear un blob con el contenido de la vCard
        const blob = new Blob([vcardString], { type: 'text/vcard;charset=utf-8;' });
        const fileName = `${contactData.name.toLowerCase().replace(/\s+/g, '_')}_contacto.vcf`;

        // Descarga en navegadores
        if (navigator.msSaveBlob) { // Para Internet Explorer antiguo
            navigator.msSaveBlob(blob, fileName);
        } else {
            const link = document.createElement('a');
            if (link.download !== undefined) {
                // Crear URL del Blob
                const url = URL.createObjectURL(blob);
                link.setAttribute('href', url);
                link.setAttribute('download', fileName);
                link.style.visibility = 'hidden';
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                // Liberar el objeto URL creado
                setTimeout(() => URL.revokeObjectURL(url), 100);
            }
        }
    });

    /* ==========================================
       2. LÓGICA DEL MODAL DE CÓDIGO QR
       ========================================== */
    // Determinar la URL para compartir
    let shareUrl = window.location.href;
    
    // Si se está ejecutando de forma local como archivo, usar un enlace de fallback útil
    if (shareUrl.startsWith('file:')) {
        shareUrl = contactData.linkedin; // El QR redirigirá a su LinkedIn
    }

    // Configurar la API de códigos QR (qrserver.com es una API gratuita, rápida y altamente confiable)
    const qrSize = 250;
    const qrApiUrl = `https://api.qrserver.com/v1/create-qr-code/?size=${qrSize}x${qrSize}&data=${encodeURIComponent(shareUrl)}`;

    // Asignar el enlace del QR e imprimirlo en pantalla de forma limpia
    qrImage.src = qrApiUrl;
    qrUrlText.textContent = shareUrl;

    // Función para abrir el modal
    const openModal = () => {
        qrModal.classList.add('show');
        document.body.style.overflow = 'hidden'; // Bloquear scroll del fondo
    };

    // Función para cerrar el modal
    const closeModal = () => {
        qrModal.classList.remove('show');
        document.body.style.overflow = ''; // Restaurar scroll
    };

    // Eventos del Modal
    btnQR.addEventListener('click', openModal);
    btnCloseModal.addEventListener('click', closeModal);

    // Cerrar modal al hacer clic en el fondo oscuro
    qrModal.addEventListener('click', (e) => {
        if (e.target === qrModal) {
            closeModal();
        }
    });

    // Cerrar modal con la tecla Esc
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && qrModal.classList.contains('show')) {
            closeModal();
        }
    });
});
