(() => {
    const key = "titaniumX-carrinho";
    const products = [...document.querySelectorAll(".comprar")].map((button, index) => ({
        id: button.dataset.productId || `produto-${index + 1}`,
        name: button.dataset.produto,
        price: Number(button.dataset.preco)
    }));
    const money = value => value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
    let cart = [];
    try {
        const saved = JSON.parse(localStorage.getItem(key) || "[]");
        if (Array.isArray(saved)) cart = saved.map(item => {
            const product = products.find(entry => entry.id === item.id || entry.name === item.name);
            const quantity = Number(item.quantity);
            return product && Number.isInteger(quantity) && quantity > 0 ? { ...product, quantity } : null;
        }).filter(Boolean);
    } catch { cart = []; }

    const dialog = document.createElement("dialog");
    dialog.className = "carrinho-dialog";
    dialog.setAttribute("aria-labelledby", "carrinho-titulo");
    dialog.innerHTML = '<div class="carrinho-cabecalho"><h2 id="carrinho-titulo">Seu carrinho</h2><button class="carrinho-fechar" type="button" aria-label="Fechar carrinho">&times;</button></div><div class="carrinho-itens" aria-live="polite"></div><div class="carrinho-rodape"><p class="carrinho-total">Total: <strong></strong></p><button type="button" class="botao" id="pedido-whatsapp">Finalizar pelo WhatsApp</button></div>';
    document.body.append(dialog);
    const list = dialog.querySelector(".carrinho-itens");
    const count = document.getElementById("quantidade");

    function save() {
        localStorage.setItem(key, JSON.stringify(cart.map(({ id, name, quantity }) => ({ id, name, quantity }))));
    }
    function render() {
        list.replaceChildren();
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
        count.textContent = totalItems;
        dialog.querySelector(".carrinho-total strong").textContent = money(total);
        dialog.querySelector("#pedido-whatsapp").disabled = cart.length === 0;
        if (!cart.length) {
            const empty = document.createElement("p");
            empty.className = "carrinho-vazio";
            empty.textContent = "Seu carrinho está vazio.";
            list.append(empty);
        }
        cart.forEach(item => {
            const row = document.createElement("article");
            row.className = "carrinho-item";
            const details = document.createElement("div");
            details.className = "carrinho-item-detalhes";
            const name = document.createElement("h3");
            name.textContent = item.name;
            const price = document.createElement("p");
            price.textContent = `${money(item.price)} cada`;
            details.append(name, price);
            const controls = document.createElement("div");
            controls.className = "carrinho-controles";
            const makeButton = (label, action, aria) => {
                const button = document.createElement("button");
                button.type = "button";
                button.textContent = label;
                button.setAttribute("aria-label", aria);
                button.dataset.action = action;
                button.dataset.id = item.id;
                return button;
            };
            controls.append(makeButton("−", "decrease", `Diminuir ${item.name}`));
            const quantity = document.createElement("span");
            quantity.textContent = item.quantity;
            controls.append(quantity, makeButton("+", "increase", `Aumentar ${item.name}`));
            const remove = makeButton("Excluir", "remove", `Remover ${item.name}`);
            remove.className = "carrinho-remover";
            controls.append(remove);
            row.append(details, controls);
            list.append(row);
        });
    }

    document.addEventListener("click", event => {
        const buy = event.target.closest(".comprar");
        if (buy) {
            event.preventDefault();
            event.stopImmediatePropagation();
            const product = products.find(item => item.name === buy.dataset.produto);
            if (!product) return;
            const existing = cart.find(item => item.id === product.id);
            if (existing) existing.quantity++;
            else cart.push({ ...product, quantity: 1 });
            save();
            render();
            buy.textContent = "Adicionado!";
            setTimeout(() => { buy.textContent = "Adicionar ao carrinho"; }, 900);
            return;
        }
        if (event.target.closest(".carrinho")) {
            event.preventDefault();
            event.stopImmediatePropagation();
            render();
            dialog.showModal();
        }
    }, true);
    list.addEventListener("click", event => {
        const button = event.target.closest("button[data-action]");
        if (!button) return;
        const item = cart.find(entry => entry.id === button.dataset.id);
        if (!item) return;
        if (button.dataset.action === "remove") cart = cart.filter(entry => entry.id !== item.id);
        else if (button.dataset.action === "increase") item.quantity++;
        else if (--item.quantity <= 0) cart = cart.filter(entry => entry.id !== item.id);
        save();
        render();
    });
    dialog.querySelector(".carrinho-fechar").addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });
    dialog.querySelector("#pedido-whatsapp").addEventListener("click", () => {
        if (!cart.length) return;
        const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
        const lines = cart.map(item => `${item.quantity}x ${item.name} — ${money(item.price * item.quantity)}`);
        const message = encodeURIComponent(`Olá! Quero fazer este pedido:\n${lines.join("\n")}\nTotal: ${money(total)}`);
        window.open(`https://wa.me/5589994465569?text=${message}`, "_blank", "noopener,noreferrer");
    });
    render();
})();
