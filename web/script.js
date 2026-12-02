const url = "http://localhost:3000";
let token = localStorage.getItem("vet_token") || "";
let usuario = JSON.parse(localStorage.getItem("vet_user") || "null");

let tutores = [];
let pets = [];
let agendamentos = [];

//----------------------------------------------------------//
// LOGIN E SESSÃO

function mostrarLogin() {
    document.getElementById("login-view").classList.remove("hidden");
    document.getElementById("app-view").classList.add("hidden");
}

function mostrarSistema() {
    document.getElementById("login-view").classList.add("hidden");
    document.getElementById("app-view").classList.remove("hidden");

    document.getElementById("logged-user").textContent = usuario.email;
    document.getElementById("welcome-user").textContent = (usuario.nome || "Usuário").split(" ")[0];

    carregarDados();
}

function sair() {
    token = "";
    usuario = null;

    localStorage.removeItem("vet_token");
    localStorage.removeItem("vet_user");

    mostrarLogin();
}

function sessaoValida() {
    try {
        const partes = token.split(".");
        const dados = JSON.parse(atob(partes[1].replace(/-/g, "+").replace(/_/g, "/")));
        return dados.exp * 1000 > Date.now();
    } catch {
        return false;
    }
}

//----------------------------------------------------------//
// AUTENTICAÇÃO

document.getElementById("login-form").addEventListener("submit", function(e) {
    e.preventDefault();

    const dados = {
        email: document.getElementById("login-email").value,
        cpf: document.getElementById("login-cpf").value.replace(/\D/g, "")
    };

    fetch(url + "/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dados)
    })
    .then(res => {
        if (!res.ok) throw new Error("E-mail ou CPF inválidos.");
        return res.json();
    })
    .then(data => {
        token = data.token;
        localStorage.setItem("vet_token", token);

        const payload = JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));

        usuario = {
            id: payload.id,
            nome: payload.nome,
            email: payload.email
        };

        localStorage.setItem("vet_user", JSON.stringify(usuario));
        mostrarSistema();
    })
    .catch(erro => {
        document.getElementById("login-message").textContent = erro.message;
    });
});

document.getElementById("show-register").addEventListener("click", function() {
    document.getElementById("register-form").classList.toggle("hidden");
});

document.getElementById("register-form").addEventListener("submit", function(e) {
    e.preventDefault();

    const dados = {
        nome: document.getElementById("register-name").value,
        email: document.getElementById("register-email").value,
        cpf: document.getElementById("register-cpf").value.replace(/\D/g, "")
    };

    fetch(url + "/tutor/cadastrar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dados)
    })
    .then(res => {
        if (!res.ok) throw new Error("Não foi possível cadastrar o tutor.");
        return res.json();
    })
    .then(() => {
        document.getElementById("register-message").textContent = "Cadastro realizado! Agora faça login.";
        document.getElementById("login-email").value = dados.email;
        document.getElementById("register-form").reset();
    })
    .catch(erro => {
        document.getElementById("register-message").textContent = erro.message;
    });
});

document.getElementById("logout-button").addEventListener("click", sair);

//----------------------------------------------------------//
// REQUISIÇÕES

function requisicao(caminho, opcoes = {}) {
    opcoes.headers = {
        "Content-Type": "application/json",
        "Authorization": "Bearer " + token
    };

    return fetch(url + caminho, opcoes).then(res => {
        if (res.status === 401) {
            sair();
            throw new Error("Sua sessão expirou. Faça login novamente.");
        }

        if (!res.ok) {
            return res.json().then(data => {
                throw new Error(data.erro || data.mensagem || "Erro na operação.");
            });
        }

        if (res.status === 204) return null;
        return res.json();
    });
}

function mensagem(texto) {
    document.getElementById("toast").textContent = texto;
    document.getElementById("toast").classList.add("show");

    setTimeout(() => {
        document.getElementById("toast").classList.remove("show");
    }, 2800);
}

function limparTexto(texto) {
    return String(texto || "").replace(/[&<>"']/g, letra => {
        return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        }[letra];
    });
}

function formatarData(data) {
    if (!data) return "—";
    return new Date(data).toLocaleString("pt-BR");
}

//----------------------------------------------------------//
// NAVEGAÇÃO

function navegar(secao) {
    document.querySelectorAll(".page-section").forEach(item => {
        item.classList.add("hidden");
    });

    document.getElementById("section-" + secao).classList.remove("hidden");

    document.querySelectorAll(".nav-link").forEach(item => {
        item.classList.toggle("active", item.dataset.section === secao);
    });

    const titulos = {
        inicio: "Início",
        tutores: "Tutores",
        pets: "Pets",
        agendamentos: "Agendamentos"
    };

    document.getElementById("page-title").textContent = titulos[secao];

    if (secao === "pets") listarPets();
    if (secao === "agendamentos") listarAgendamentos();
}

document.querySelectorAll(".nav-link").forEach(botao => {
    botao.addEventListener("click", () => navegar(botao.dataset.section));
});

document.querySelectorAll("[data-go]").forEach(botao => {
    botao.addEventListener("click", () => navegar(botao.dataset.go));
});

//----------------------------------------------------------//
// CARREGAR DADOS

function carregarDados() {
    requisicao("/tutor/listar")
    .then(data => {
        tutores = data;
        listarTutores();

        return requisicao("/pet/listar");
    })
    .then(data => {
        pets = data;
        listarPets();

        return requisicao("/agendamento/listar");
    })
    .then(data => {
        agendamentos = data;
        listarAgendamentos();
        carregarInicio();
    })
    .catch(erro => mensagem(erro.message));
}

//----------------------------------------------------------//
// TELA INICIAL

function carregarInicio() {
    document.getElementById("count-tutores").textContent = tutores.length;
    document.getElementById("count-pets").textContent = pets.length;
    document.getElementById("count-agendamentos").textContent = agendamentos.length;

    const lista = [...agendamentos].sort((a, b) => {
        return new Date(a.data) - new Date(b.data);
    }).slice(0, 5);

    document.getElementById("home-appointments").innerHTML = montarTabela(
        ["Data", "Agendamento", "Pet"],
        lista.map(a => [
            formatarData(a.data),
            limparTexto(a.titulo),
            limparTexto(a.pet?.nome)
        ])
    );
}

function montarTabela(titulos, linhas) {
    if (linhas.length === 0) {
        return '<div class="empty">Nenhum registro encontrado.</div>';
    }

    let html = "<table><thead><tr>";

    titulos.forEach(titulo => {
        html += `<th>${titulo}</th>`;
    });

    html += "</tr></thead><tbody>";

    linhas.forEach(linha => {
        html += "<tr>";

        linha.forEach(valor => {
            html += `<td>${valor || "—"}</td>`;
        });

        html += "</tr>";
    });

    html += "</tbody></table>";
    return html;
}

//----------------------------------------------------------//
// TUTORES

function listarTutores(pesquisa = "") {
    const resultado = tutores.filter(tutor => {
        return (tutor.nome + " " + tutor.email)
            .toLowerCase()
            .includes(pesquisa.toLowerCase());
    });

    document.getElementById("tutor-list").innerHTML = resultado.length
        ? `<table>
            <thead><tr><th>Nome</th><th>E-mail</th><th>Ação</th></tr></thead>
            <tbody>
                ${resultado.map(tutor => `
                    <tr>
                        <td>${limparTexto(tutor.nome)}</td>
                        <td>${limparTexto(tutor.email)}</td>
                        <td><button class="table-action" onclick="editarTutor(${tutor.id})">Editar</button></td>
                    </tr>
                `).join("")}
            </tbody>
        </table>`
        : '<div class="empty">Nenhum tutor encontrado.</div>';
}

document.getElementById("tutor-search").addEventListener("input", function() {
    listarTutores(this.value);
});

function editarTutor(id) {
    const tutor = tutores.find(item => item.id === id);
    if (!tutor) return;

    document.getElementById("tutor-id").value = tutor.id;
    document.getElementById("tutor-nome").value = tutor.nome;
    document.getElementById("tutor-email").value = tutor.email;
    document.getElementById("tutor-cpf").value = "";
    document.getElementById("tutor-cpf").required = false;
    document.getElementById("tutor-cpf").placeholder = "Deixe vazio para manter o CPF";

    document.getElementById("tutor-submit").textContent = "Salvar alterações";
    document.getElementById("tutor-cancel").classList.remove("hidden");
}

function limparTutor() {
    document.getElementById("tutor-form").reset();
    document.getElementById("tutor-id").value = "";
    document.getElementById("tutor-cpf").required = true;
    document.getElementById("tutor-cpf").placeholder = "Somente números";
    document.getElementById("tutor-submit").textContent = "Cadastrar tutor";
    document.getElementById("tutor-cancel").classList.add("hidden");
}

document.getElementById("tutor-cancel").addEventListener("click", limparTutor);

document.getElementById("tutor-form").addEventListener("submit", function(e) {
    e.preventDefault();

    const id = document.getElementById("tutor-id").value;

    const dados = {
        nome: document.getElementById("tutor-nome").value,
        email: document.getElementById("tutor-email").value
    };

    if (document.getElementById("tutor-cpf").value) {
        dados.cpf = document.getElementById("tutor-cpf").value.replace(/\D/g, "");
    }

    if (!id && !dados.cpf) {
        return mensagem("Informe o CPF.");
    }

    requisicao(id ? "/tutor/atualizar/" + id : "/tutor/cadastrar", {
        method: id ? "PUT" : "POST",
        body: JSON.stringify(dados)
    })
    .then(() => {
        limparTutor();
        carregarDados();
        mensagem(id ? "Tutor atualizado!" : "Tutor cadastrado!");
    })
    .catch(erro => mensagem(erro.message));
});

//----------------------------------------------------------//
// PETS

function listarPets() {
    document.getElementById("pet-tutor").innerHTML = '<option value="">Selecione um tutor</option>';

    tutores.forEach(tutor => {
        document.getElementById("pet-tutor").innerHTML += `
            <option value="${tutor.id}">${limparTexto(tutor.nome)}</option>
        `;
    });

    document.getElementById("appointment-pet").innerHTML = '<option value="">Selecione um pet</option>';

    pets.forEach(pet => {
        document.getElementById("appointment-pet").innerHTML += `
            <option value="${pet.id}">${limparTexto(pet.nome)}</option>
        `;
    });

    document.getElementById("pet-list").innerHTML = pets.length
        ? `<table>
            <thead><tr><th>Pet</th><th>Tipo</th><th>Tutor</th><th>Ação</th></tr></thead>
            <tbody>
                ${pets.map(pet => `
                    <tr>
                        <td>${limparTexto(pet.nome)}</td>
                        <td>${limparTexto(pet.tipo)}</td>
                        <td>${limparTexto(pet.tutor?.nome || "—")}</td>
                        <td><button class="table-action" onclick="editarPet(${pet.id})">Editar</button></td>
                    </tr>
                `).join("")}
            </tbody>
        </table>`
        : '<div class="empty">Nenhum pet cadastrado.</div>';
}

function editarPet(id) {
    const pet = pets.find(item => item.id === id);
    if (!pet) return;

    document.getElementById("pet-id").value = pet.id;
    document.getElementById("pet-nome").value = pet.nome;
    document.getElementById("pet-tipo").value = pet.tipo;
    document.getElementById("pet-tutor").value = pet.tutorId;

    document.getElementById("pet-submit").textContent = "Salvar alterações";
    document.getElementById("pet-cancel").classList.remove("hidden");
}

function limparPet() {
    document.getElementById("pet-form").reset();
    document.getElementById("pet-id").value = "";

    document.getElementById("pet-submit").textContent = "Cadastrar pet";
    document.getElementById("pet-cancel").classList.add("hidden");
}

document.getElementById("pet-cancel").addEventListener("click", limparPet);

document.getElementById("pet-form").addEventListener("submit", function(e) {
    e.preventDefault();

    const id = document.getElementById("pet-id").value;

    const dados = {
        nome: document.getElementById("pet-nome").value,
        tipo: document.getElementById("pet-tipo").value,
        tutorId: Number(document.getElementById("pet-tutor").value)
    };

    requisicao(id ? "/pet/atualizar/" + id : "/pet/cadastrar", {
        method: id ? "PUT" : "POST",
        body: JSON.stringify(dados)
    })
    .then(() => {
        limparPet();
        carregarDados();
        mensagem(id ? "Pet atualizado!" : "Pet cadastrado!");
    })
    .catch(erro => mensagem(erro.message));
});

//----------------------------------------------------------//
// AGENDAMENTOS

function listarAgendamentos() {
    document.getElementById("appointment-pet").innerHTML = '<option value="">Selecione um pet</option>';

    pets.forEach(pet => {
        document.getElementById("appointment-pet").innerHTML += `
            <option value="${pet.id}">${limparTexto(pet.nome)}</option>
        `;
    });

    const lista = [...agendamentos].sort((a, b) => {
        return new Date(a.data) - new Date(b.data);
    });

    document.getElementById("appointment-list").innerHTML = lista.length
        ? `<table>
            <thead>
                <tr><th>Data</th><th>Descrição</th><th>Pet</th><th>Ação</th></tr>
            </thead>
            <tbody>
                ${lista.map(a => `
                    <tr>
                        <td>${formatarData(a.data)}</td>
                        <td>${limparTexto(a.titulo)}</td>
                        <td>${limparTexto(a.pet?.nome || "—")}</td>
                        <td><button class="table-action" onclick="editarAgendamento(${a.id})">Editar</button></td>
                    </tr>
                `).join("")}
            </tbody>
        </table>`
        : '<div class="empty">Nenhum agendamento cadastrado.</div>';
}

function editarAgendamento(id) {
    const agendamento = agendamentos.find(item => item.id === id);
    if (!agendamento) return;

    document.getElementById("appointment-id").value = agendamento.id;
    document.getElementById("appointment-title").value = agendamento.titulo;

    const data = new Date(agendamento.data);
    data.setMinutes(data.getMinutes() - data.getTimezoneOffset());

    document.getElementById("appointment-date").value = data.toISOString().slice(0, 16);
    document.getElementById("appointment-pet").value = agendamento.petId;

    document.getElementById("appointment-submit").textContent = "Salvar alterações";
    document.getElementById("appointment-cancel").classList.remove("hidden");
}

function limparAgendamento() {
    document.getElementById("appointment-form").reset();
    document.getElementById("appointment-id").value = "";

    document.getElementById("appointment-submit").textContent = "Cadastrar agendamento";
    document.getElementById("appointment-cancel").classList.add("hidden");
}

document.getElementById("appointment-cancel").addEventListener("click", limparAgendamento);

document.getElementById("appointment-form").addEventListener("submit", function(e) {
    e.preventDefault();

    const id = document.getElementById("appointment-id").value;

    const dados = {
        titulo: document.getElementById("appointment-title").value,
        data: new Date(document.getElementById("appointment-date").value).toISOString(),
        petId: Number(document.getElementById("appointment-pet").value)
    };

    requisicao(id ? "/agendamento/atualizar/" + id : "/agendamento/cadastrar", {
        method: id ? "PUT" : "POST",
        body: JSON.stringify(dados)
    })
    .then(() => {
        limparAgendamento();
        carregarDados();
        mensagem(id ? "Agendamento atualizado!" : "Agendamento cadastrado!");
    })
    .catch(erro => mensagem(erro.message));
});

//----------------------------------------------------------//
// INICIAR

if (token && sessaoValida() && usuario) {
    mostrarSistema();
} else {
    sair();
}
