const API_URL = 'http://localhost/dashboard/SkyMilles/pacotes.php';

document.addEventListener('DOMContentLoaded', function() {
    console.log('%c📦 Sistema de Cadastro de Pacotes Iniciado!', 'background: #2c5364; color: white; font-size: 16px; padding: 10px;');
    configurarFormulario();
});

function configurarFormulario() {
    aplicarMascaras();
    document.getElementById('pacoteForm').addEventListener('submit', cadastrarPacote);
    document.getElementById('duracao').addEventListener('change', calcularDataFim);
}

function aplicarMascaras() {
    document.getElementById('valorBase').addEventListener('input', function(e) {
        let value = e.target.value.replace(/\D/g, '');
        if (value) {
            value = (parseInt(value) / 100).toLocaleString('pt-BR', { 
                minimumFractionDigits: 2, 
                maximumFractionDigits: 2 
            });
            e.target.value = 'R$ ' + value;
        }
    });
}

function calcularDataFim() {
    const dataInicio = document.getElementById('dataInicio').value;
    const duracao = parseInt(document.getElementById('duracao').value);
    
    if (dataInicio && duracao) {
        const data = new Date(dataInicio);
        data.setDate(data.getDate() + duracao - 1);
        
        const ano = data.getFullYear();
        const mes = String(data.getMonth() + 1).padStart(2, '0');
        const dia = String(data.getDate()).padStart(2, '0');
        
        document.getElementById('dataFim').value = `${ano}-${mes}-${dia}`;
    }
}

async function cadastrarPacote(e) {
    e.preventDefault();
    
    const dataInicio = new Date(document.getElementById('dataInicio').value);
    const dataFim = new Date(document.getElementById('dataFim').value);
    
    if (dataFim <= dataInicio) {
        showMessage('Data de término deve ser após a data de início!', 'error');
        return;
    }
    
    const valorBase = document.getElementById('valorBase').value.replace(/\D/g, '');
    if (!valorBase || parseInt(valorBase) <= 0) {
        showMessage('Valor base inválido!', 'error');
        return;
    }
    
    const vagasDisponivel = parseInt(document.getElementById('vagasDisponivel').value);
    const vagas = parseInt(document.getElementById('vagas').value);
    
    if (vagasDisponivel > vagas) {
        showMessage('Vagas disponíveis não podem ser maiores que o total de vagas!', 'error');
        return;
    }
    
    const inclusos = Array.from(document.querySelectorAll('input[name="inclusos"]:checked'))
        .map(cb => cb.id)
        .join(', ');
    
    const pacote = {
        nome_pacote: document.getElementById('nomePacote').value,
        destino: document.getElementById('destino').value,
        duracao: document.getElementById('duracao').value,
        data_inicio: document.getElementById('dataInicio').value,
        data_fim: document.getElementById('dataFim').value,
        tipo_pacote: document.getElementById('tipo').value,
        categoria_hotel: document.getElementById('categoriaHotel').value,
        companhia_aerea: document.getElementById('companhiaAerea').value,
        valor_base: (parseInt(valorBase) / 100).toFixed(2),
        desconto: document.getElementById('desconto').value || 0,
        vagas_totais: vagas,
        vagas_disponiveis: vagasDisponivel,
        status: document.getElementById('status').value,
        inclusos: inclusos,
        descricao: document.getElementById('descricao').value,
        observacoes: document.getElementById('observacoes').value
    };
    
    console.log('📤 Enviando pacote:', pacote);
    
    const btnCadastrar = document.getElementById('btnCadastrar');
    const textoOriginal = btnCadastrar.innerHTML;
    btnCadastrar.disabled = true;
    btnCadastrar.innerHTML = '<span class="loading-spinner"></span> Cadastrando...';
    
    try {
        const response = await fetch(`${API_URL}?action=cadastrar`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(pacote)
        });
        
        const result = await response.json();
        console.log('Resposta:', result);
        
        if (result.success) {
            console.log('✅ Pacote cadastrado:', result.data);
            showMessage('🎉 Pacote cadastrado com sucesso! Redirecionando...', 'success');
            
            setTimeout(() => {
                document.getElementById('pacoteForm').reset();
                window.location.href = 'visuPacote.html';
            }, 2000);
        } else {
            console.error('❌ Erro:', result.message);
            showMessage('Erro: ' + result.message, 'error');
            btnCadastrar.disabled = false;
            btnCadastrar.innerHTML = textoOriginal;
        }
    } catch (error) {
        console.error('❌ Erro:', error);
        showMessage('Erro ao conectar com o servidor!', 'error');
        btnCadastrar.disabled = false;
        btnCadastrar.innerHTML = textoOriginal;
    }
}

function showMessage(text, type) {
    const existing = document.querySelector('.message');
    if (existing) existing.remove();
    
    const message = document.createElement('div');
    message.className = `message ${type}`;
    message.textContent = text;
    document.body.appendChild(message);
    
    setTimeout(() => message.remove(), 4000);
}

function cancelar() {
    if (confirm('Deseja realmente cancelar o cadastro?')) {
        document.getElementById('pacoteForm').reset();
        showMessage('Formulário cancelado', 'info');
    }
}
