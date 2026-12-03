(() => {
    const dialog = document.querySelector('#service-dialog');
    const options = [...dialog.querySelectorAll('input[name="servico"]')];
    const message = dialog.querySelector('#service-message');
    const whatsapp = dialog.querySelector('#service-whatsapp');
    const status = dialog.querySelector('#service-copy-status');

    function updateMessage(service) {
        message.value = `Olá, Rosangela! Gostaria de saber mais sobre o serviço de ${service.toLocaleLowerCase('pt-BR')} no Floreatelier. Posso enviar uma foto da peça para você avaliar e me passar um orçamento?`;
        whatsapp.href = whatsappLink(message.value);
        status.textContent = '';
    }

    for (const link of document.querySelectorAll('[data-service]')) {
        link.setAttribute('aria-haspopup', 'dialog');
        link.setAttribute('aria-controls', dialog.id);
        link.addEventListener('click', event => {
            if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            const option = options.find(input => input.value === link.dataset.service);
            option.checked = true;
            updateMessage(option.value);
            dialog.showModal();
            option.focus();
        });
    }

    for (const option of options) {
        option.addEventListener('change', () => updateMessage(option.value));
    }

    dialog.querySelector('#service-copy').addEventListener('click', async () => {
        const currentMessage = message.value;
        try {
            await navigator.clipboard.writeText(currentMessage);
            if (dialog.open && message.value === currentMessage) {
                status.textContent = 'Mensagem copiada.';
            }
        } catch {
            if (dialog.open && message.value === currentMessage) {
                message.focus();
                message.select();
                status.textContent = 'Mensagem selecionada. Use a opção de copiar do seu dispositivo.';
            }
        }
    });
})();
