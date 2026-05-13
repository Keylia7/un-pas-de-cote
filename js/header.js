function injectHeader() {
    const header = document.createElement('a');
    header.href = 'index.html';
    header.className = 'nav-back';
    header.innerHTML = `
        <svg width="87" height="42">
            <use href="assets/svg/icons.svg#logo-un-pas"/>
        </svg>
        <svg width="108" height="42">
            <use href="assets/svg/icons.svg#logo-de-cote"/>
        </svg>
    `;
    document.body.appendChild(header);
}

injectHeader();