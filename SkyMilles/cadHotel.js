// ==================== hoteis.js ====================
// ⚠️ IMPORTANTE: Configure a URL da sua API aqui
// Se estiver usando XAMPP: 'http://localhost/SkyMilles/api.php'
// Se estiver usando outro servidor, ajuste conforme necessário
const API_URL = 'http://localhost/dashboard/SkyMilles/api.php';

// ========== INICIALIZAÇÃO ==========
document.addEventListener('DOMContentLoaded', function() {
    console.log('%c🏨 Sistema de Hotéis Iniciado!', 'background: #8B4513; color: white; font-size: 16px; padding: 10px;');
    testarConexaoAPI();
    configurarFormulario();
});

// ========== TESTAR CONEXÃO COM API ==========
async function testarConexaoAPI() {
    try {
        console.log('🔧 Testando conexão com API...');
        const response = await fetch(`${API_URL}?action=listar&resource=hoteis`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json'
            }
        });
        
        const result = await response.json();
        
        if (response.ok && result.success) {
            console.log('✅ API conectada com sucesso!');
            console.log(`📊 Total de quartos: ${result.data.length}`);
            return true;
        } else {
            console.error('❌ Erro na API:', result.message);
            showMessage('Erro: ' + result.message, 'error');
            return false;
        }
    } catch (error) {
        console.error('❌ Erro de conexão:', error);
        showMessage('Não foi possível conectar ao servidor.', 'error');
        return false;
    }
}

// ========== CONFIGURAR FORMULÁRIO ==========
function configurarFormulario() {
    // Formatar valor como moeda
    const inputValor = document.getElementById('valorDiaria');
    if (inputValor) {
        inputValor.addEventListener('input', function(e) {
            let value = e.target.value.replace(/\D/g, '');
            value = (value / 100).toFixed(2);
            value = value.replace('.', ',');
            value = value.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
            e.target.value = 'R$ ' + value;
        });
    }

    // Validar datas
    const inputCheckOut = document.getElementById('dataCheckOut');
    if (inputCheckOut) {
        inputCheckOut.addEventListener('change', function() {
            const checkIn = new Date(document.getElementById('dataCheckIn').value);
            const checkOut = new Date(this.value);
            
            if (checkOut <= checkIn) {
                showMessage('O check-out deve ser posterior ao check-in!', 'error');
                this.value = '';
            }
        });
    }

    // Submeter formulário
    const form = document.getElementById('hotelForm');
    if (form) {
        form.addEventListener('submit', async function(e) {
            e.preventDefault();
            await cadastrarQuarto();
        });
    }
}

// ========== OBTER COMODIDADES SELECIONADAS ==========
function obterComodidades() {
    const checkboxes = document.querySelectorAll('input[name="comodidades"]:checked');
    const comodidades = Array.from(checkboxes).map(cb => {
        return cb.nextElementSibling.textContent.trim();
    });
    return comodidades.join(', ');
}

// ========== CADASTRAR QUARTO ==========
async function cadastrarQuarto() {
    const quarto = {
        nomeHotel: document.getElementById('nomeHotel').value,
        categoria: document.getElementById('categoria').value,
        cidade: document.getElementById('cidade').value,
        endereco: document.getElementById('endereco').value,
        tipoQuarto: document.getElementById('tipoQuarto').value,
        numeroQuarto: document.getElementById('numeroQuarto').value,
        capacidade: document.getElementById('capacidade').value,
        valorDiaria: document.getElementById('valorDiaria').value,
        disponibilidade: document.getElementById('disponibilidade').value,
        dataCheckIn: document.getElementById('dataCheckIn').value || null,
        dataCheckOut: document.getElementById('dataCheckOut').value || null,
        cafeManha: document.getElementById('cafeManha').value,
        comodidades: obterComodidades(),
        observacoes: document.getElementById('observacoes').value
    };

    console.log('📝 Enviando quarto:', quarto);

    try {
        const response = await fetch(`${API_URL}?action=cadastrar&resource=hoteis`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(quarto)
        });

        const result = await response.json();
        console.log('Resposta:', result);
        
        if (result.success) {
            console.log('✅ Quarto cadastrado:', result.data);
            showMessage('🏨 Quarto cadastrado com sucesso!', 'success');
            
            setTimeout(() => {
                document.getElementById('hotelForm').reset();
                window.location.href = 'visuHoteis.html';
            }, 1500);
        } else {
            console.error('❌ Erro:', result.message);
            showMessage('Erro: ' + result.message, 'error');
        }
    } catch (error) {
        console.error('❌ Erro:', error);
        showMessage('Erro ao conectar com o servidor!', 'error');
    }
}

// ========== DELETAR QUARTO ==========
async function deletarQuarto(id) {
    if (!confirm('⚠️ Deseja realmente deletar este quarto?')) {
        return false;
    }
    
    try {
        const response = await fetch(`${API_URL}?action=deletar&id=${id}&resource=hoteis`, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json'
            }
        });
        const result = await response.json();
        
        if (result.success) {
            showMessage('✅ Quarto deletado com sucesso!', 'success');
            return true;
        } else {
            showMessage('❌ ' + result.message, 'error');
            return false;
        }
    } catch (error) {
        console.error('❌ Erro:', error);
        showMessage('Erro ao deletar quarto!', 'error');
        return false;
    }
}

// ========== ATUALIZAR QUARTO ==========
async function atualizarQuarto(quartoData) {
    try {
        console.log('📝 Atualizando quarto:', quartoData);
        const response = await fetch(`${API_URL}?action=atualizar&resource=hoteis`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(quartoData)
        });
        const result = await response.json();
        
        if (result.success) {
            showMessage('✅ Quarto atualizado com sucesso!', 'success');
            return true;
        } else {
            showMessage('❌ ' + result.message, 'error');
            return false;
        }
    } catch (error) {
        console.error('❌ Erro:', error);
        showMessage('Erro ao atualizar quarto!', 'error');
        return false;
    }
}

// ========== FUNÇÕES AUXILIARES ==========
function showMessage(text, type) {
    const existing = document.querySelector('.message');
    if (existing) existing.remove();

    const message = document.createElement('div');
    message.className = `message ${type}`;
    message.textContent = text;
    document.body.appendChild(message);

    setTimeout(() => message.remove(), 3000);
}

function cancelar() {
    if (confirm('Deseja realmente cancelar?')) {
        document.getElementById('hotelForm').reset();
        showMessage('Formulário cancelado', 'error');
    }
}

function voltar() {
    if (confirm('Deseja voltar?')) {
        window.history.back();
    }
}

// ========== DISPONIBILIZAR FUNÇÕES GLOBALMENTE ==========
window.deletarQuarto = deletarQuarto;
window.cancelar = cancelar;
window.voltar = voltar;

// ========== MENSAGEM DE AJUDA ==========
console.log('%c==========================================', 'color: #8B4513;');
console.log('%c🏨 SISTEMA DE HOTÉIS - FUNÇÕES DISPONÍVEIS', 'color: #8B4513; font-size: 14px; font-weight: bold;');
console.log('%c==========================================', 'color: #8B4513;');
console.log('%cFunções de Consulta:', 'color: #27ae60; font-weight: bold;');
console.log('  📋 listarQuartos() - Lista todos os quartos em tabela');
console.log('  🔍 buscarQuartoPorNumero("501") - Busca quarto específico');
console.log('  🏨 buscarQuartosPorHotel("Paradise") - Filtra por hotel');
console.log('  🎯 buscarQuartosPorCidade("São Paulo") - Filtra por cidade');
console.log('  🛏️ buscarQuartosPorTipo("Suíte") - Filtra por tipo');
console.log('  📊 buscarQuartosPorDisponibilidade("Disponível") - Filtra por status');
console.log('%cFunções de Ação:', 'color: #e74c3c; font-weight: bold;');
console.log('  🗑️ deletarQuarto(1) - Remove quarto pelo ID');
console.log('  📝 atualizarQuarto({...}) - Atualiza dados do quarto');
console.log('  💾 exportarQuartos() - Exporta para JSON');
console.log('%cDiagnóstico:', 'color: #f39c12; font-weight: bold;');
console.log('  🔧 testarConexaoAPI() - Testa conexão com servidor');
console.log('%c==========================================', 'color: #8B4513;');