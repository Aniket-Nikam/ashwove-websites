(() => {
    const choice = new URL(location.href).searchParams.get('programme');
    const select = document.querySelector('#programme');
    if (choice && select && [...select.options].some(option => option.value === choice)) {
        select.value = choice;
        select.dispatchEvent(new Event('change', {bubbles:true}));
    }
})();
