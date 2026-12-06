import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { API_URL } from '../constants/api';

type Agente = {
  id: number;
  nome: string;
  classe: string;
  origem: string;
  nex: number;
  patente: string;
  status: string;
};

const STATUS = ['Ativo', 'Livre', 'Em missão', 'Morto'];

const CORES_STATUS: Record<string, string> = {
  Ativo: '#4caf50',
  Livre: '#2196f3',
  'Em missão': '#ff9800',
  Morto: '#777777',
};

export default function AgenteScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [agente, setAgente] = useState<Agente | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [processando, setProcessando] = useState(false);
  const [mensagem, setMensagem] = useState('');
  const [erro, setErro] = useState(false);
  const [confirmacao, setConfirmacao] = useState<'morto' | 'excluir' | null>(null);

  useEffect(() => {
    carregarAgente();
  }, [id]);

  async function carregarAgente() {
    setCarregando(true);
    try {
      const resposta = await fetch(`${API_URL}/agentes/${id}`);
      const dados = await resposta.json();
      if (resposta.ok) {
        setAgente(dados);
      } else {
        setErro(true);
        setMensagem(dados.detail ?? 'Erro ao carregar agente.');
      }
    } catch {
      setErro(true);
      setMensagem('Não foi possível conectar à API.');
    } finally {
      setCarregando(false);
    }
  }

  function escolherStatus(novoStatus: string) {
    if (!agente || novoStatus === agente.status) return;
    setMensagem('');
    if (novoStatus === 'Morto') {
      setConfirmacao('morto'); // pede confirmação, pois é irreversível
      return;
    }
    enviarStatus(novoStatus);
  }

  async function enviarStatus(novoStatus: string) {
    setProcessando(true);
    setMensagem('');
    setConfirmacao(null);
    try {
      const resposta = await fetch(`${API_URL}/agentes/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: novoStatus }),
      });
      const dados = await resposta.json();
      if (resposta.ok) {
        setAgente(dados.agente);
        setErro(false);
        setMensagem(dados.mensagem);
      } else {
        setErro(true);
        setMensagem(typeof dados.detail === 'string' ? dados.detail : 'Erro ao alterar status.');
      }
    } catch {
      setErro(true);
      setMensagem('Não foi possível conectar à API.');
    } finally {
      setProcessando(false);
    }
  }

  function pedirExclusao() {
    setMensagem('');
    if (agente && agente.status !== 'Morto') {
      // A API recusa e devolve a mensagem da regra
      excluirAgente();
      return;
    }
    setConfirmacao('excluir');
  }

  async function excluirAgente() {
    setProcessando(true);
    setMensagem('');
    setConfirmacao(null);
    try {
      const resposta = await fetch(`${API_URL}/agentes/${id}`, { method: 'DELETE' });
      const dados = await resposta.json();
      if (resposta.ok) {
        router.back();
      } else {
        setErro(true);
        setMensagem(dados.detail ?? 'Erro ao excluir.');
      }
    } catch {
      setErro(true);
      setMensagem('Não foi possível conectar à API.');
    } finally {
      setProcessando(false);
    }
  }

  if (carregando) {
    return (
      <View style={[styles.container, { justifyContent: 'center' }]}>
        <Stack.Screen options={{ headerShown: false }} />
        <ActivityIndicator size="large" color="#B51F24" />
      </View>
    );
  }

  if (!agente) {
    return (
      <View style={[styles.container, { justifyContent: 'center' }]}>
        <Stack.Screen options={{ headerShown: false }} />
        <Text style={styles.mensagemErro}>{mensagem || 'Agente não encontrado.'}</Text>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.link}>Voltar ao painel</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const cor = CORES_STATUS[agente.status] ?? '#777777';
  const morto = agente.status === 'Morto';

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />

      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>ORDO REALITAS</Text>
        <Text style={styles.subtitle}>FICHA DO AGENTE</Text>

        <View style={[styles.ficha, { borderLeftColor: cor }]}>
          <View style={styles.fichaTopo}>
            <Text style={styles.nome}>{agente.nome}</Text>
            <Text style={[styles.statusBadge, { color: cor, borderColor: cor }]}>
              {agente.status.toUpperCase()}
            </Text>
          </View>

          <Text style={styles.label}>CLASSE</Text>
          <Text style={styles.valor}>{agente.classe}</Text>

          <Text style={styles.label}>ORIGEM</Text>
          <Text style={styles.valor}>{agente.origem}</Text>

          <Text style={styles.label}>NEX</Text>
          <Text style={styles.valor}>{agente.nex}%</Text>

          <Text style={styles.label}>PATENTE</Text>
          <Text style={styles.valor}>{agente.patente}</Text>

          <Text style={styles.id}>ID {agente.id}</Text>
        </View>

        <Text style={styles.secao}>ALTERAR STATUS</Text>
        {morto ? (
          <Text style={styles.aviso}>
            Agente morto: o status não pode mais ser alterado.
          </Text>
        ) : (
          <View style={styles.opcoes}>
            {STATUS.map((opcao) => {
              const ativo = opcao === agente.status;
              const corOpcao = CORES_STATUS[opcao];
              return (
                <TouchableOpacity
                  key={opcao}
                  disabled={processando}
                  style={[
                    styles.chip,
                    { borderColor: corOpcao },
                    ativo && { backgroundColor: corOpcao },
                  ]}
                  onPress={() => escolherStatus(opcao)}
                >
                  <Text style={[styles.chipTexto, { color: ativo ? '#fff' : corOpcao }]}>
                    {opcao}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        {confirmacao !== null && (
          <View style={styles.confirmacao}>
            <Text style={styles.confirmacaoTexto}>
              {confirmacao === 'morto'
                ? 'Marcar como Morto é irreversível. Confirmar?'
                : `Excluir a ficha de ${agente.nome} permanentemente?`}
            </Text>
            <View style={styles.confirmacaoBotoes}>
              <TouchableOpacity
                style={styles.botaoConfirmar}
                onPress={() => (confirmacao === 'morto' ? enviarStatus('Morto') : excluirAgente())}
              >
                <Text style={styles.botaoConfirmarTexto}>CONFIRMAR</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.botaoCancelar} onPress={() => setConfirmacao(null)}>
                <Text style={styles.botaoCancelarTexto}>CANCELAR</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {mensagem !== '' && (
          <Text style={erro ? styles.mensagemErro : styles.mensagemOk}>{mensagem}</Text>
        )}

        <TouchableOpacity
          style={[styles.botaoExcluir, processando && { opacity: 0.6 }]}
          onPress={pedirExclusao}
          disabled={processando}
        >
          <Text style={styles.botaoExcluirTexto}>EXCLUIR FICHA</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.link}>Voltar ao painel</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#111111',
  },
  scroll: {
    padding: 24,
    paddingTop: 56,
    paddingBottom: 48,
  },
  title: {
    color: '#B51F24',
    fontSize: 26,
    fontWeight: 'bold',
    letterSpacing: 3,
    textAlign: 'center',
  },
  subtitle: {
    color: '#888',
    fontSize: 12,
    letterSpacing: 3,
    textAlign: 'center',
    marginTop: 6,
    marginBottom: 28,
  },
  ficha: {
    backgroundColor: '#161616',
    borderWidth: 1,
    borderColor: '#2a2a2a',
    borderLeftWidth: 3,
    borderRadius: 4,
    padding: 20,
  },
  fichaTopo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  nome: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: 'bold',
    flexShrink: 1,
  },
  statusBadge: {
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 1,
    borderWidth: 1,
    borderRadius: 3,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  label: {
    color: '#888',
    fontSize: 11,
    letterSpacing: 2,
    marginTop: 10,
  },
  valor: {
    color: '#EEEEEE',
    fontSize: 16,
    marginTop: 2,
  },
  id: {
    color: '#555',
    fontSize: 11,
    marginTop: 16,
  },
  secao: {
    color: '#aaa',
    fontSize: 11,
    letterSpacing: 2,
    marginTop: 28,
    marginBottom: 10,
  },
  opcoes: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  chip: {
    borderWidth: 1,
    borderRadius: 4,
    paddingVertical: 8,
    paddingHorizontal: 14,
    marginRight: 8,
    marginBottom: 8,
  },
  chipTexto: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  aviso: {
    color: '#888',
    fontSize: 13,
  },
  confirmacao: {
    backgroundColor: '#1d1111',
    borderWidth: 1,
    borderColor: '#B51F24',
    borderRadius: 4,
    padding: 16,
    marginTop: 16,
  },
  confirmacaoTexto: {
    color: '#EEEEEE',
    fontSize: 14,
    textAlign: 'center',
  },
  confirmacaoBotoes: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
    marginTop: 14,
  },
  botaoConfirmar: {
    backgroundColor: '#B51F24',
    borderRadius: 4,
    paddingVertical: 10,
    paddingHorizontal: 20,
  },
  botaoConfirmarTexto: {
    color: '#fff',
    fontWeight: 'bold',
    letterSpacing: 2,
    fontSize: 12,
  },
  botaoCancelar: {
    borderWidth: 1,
    borderColor: '#555',
    borderRadius: 4,
    paddingVertical: 10,
    paddingHorizontal: 20,
  },
  botaoCancelarTexto: {
    color: '#aaa',
    fontWeight: 'bold',
    letterSpacing: 2,
    fontSize: 12,
  },
  mensagemOk: {
    color: '#4caf50',
    textAlign: 'center',
    marginTop: 16,
    fontSize: 13,
  },
  mensagemErro: {
    color: '#ff5252',
    textAlign: 'center',
    marginTop: 16,
    fontSize: 13,
  },
  botaoExcluir: {
    borderWidth: 1,
    borderColor: '#B51F24',
    borderRadius: 4,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 32,
  },
  botaoExcluirTexto: {
    color: '#B51F24',
    fontWeight: 'bold',
    letterSpacing: 3,
  },
  link: {
    color: '#888',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 24,
    letterSpacing: 1,
  },
});