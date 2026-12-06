import { Stack, useRouter } from 'expo-router';
import { useState } from 'react';
import {
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { API_URL } from '../constants/api';

const CLASSES = ['Combatente', 'Especialista', 'Ocultista'];
const PATENTES = ['Recruta', 'Operador', 'Agente Especial', 'Oficial de Operações', 'Agente de Elite'];
const STATUS = ['Ativo', 'Livre', 'Em missão', 'Morto'];

function Opcoes({
  opcoes,
  valor,
  onSelecionar,
}: {
  opcoes: string[];
  valor: string;
  onSelecionar: (v: string) => void;
}) {
  return (
    <View style={styles.opcoes}>
      {opcoes.map((opcao) => {
        const ativo = opcao === valor;
        return (
          <TouchableOpacity
            key={opcao}
            style={[styles.chip, ativo && styles.chipAtivo]}
            onPress={() => onSelecionar(opcao)}
          >
            <Text style={[styles.chipTexto, ativo && styles.chipTextoAtivo]}>{opcao}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

export default function NovoAgenteScreen() {
  const router = useRouter();
  const [nome, setNome] = useState('');
  const [classe, setClasse] = useState('');
  const [origem, setOrigem] = useState('');
  const [nex, setNex] = useState('');
  const [patente, setPatente] = useState('');
  const [status, setStatus] = useState('Ativo');
  const [mensagem, setMensagem] = useState('');
  const [carregando, setCarregando] = useState(false);

  async function handleRegistrar() {
    setMensagem('');

    if (!nome.trim() || !origem.trim() || !nex.trim() || !classe || !patente || !status) {
      setMensagem('Preencha todos os campos e escolha classe, patente e status.');
      return;
    }

    const nexNumero = Number(nex);
    if (!Number.isInteger(nexNumero) || nexNumero < 0 || nexNumero > 99) {
      setMensagem('NEX deve ser um número inteiro entre 0 e 99.');
      return;
    }

    setCarregando(true);
    try {
      // Calcula o próximo ID com base nos agentes já cadastrados
      const listaResposta = await fetch(`${API_URL}/agentes`);
      const lista: { id: number }[] = await listaResposta.json();
      const proximoId = lista.length > 0 ? Math.max(...lista.map((a) => a.id)) + 1 : 1;

      const resposta = await fetch(`${API_URL}/agentes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: proximoId,
          nome: nome.trim(),
          classe,
          origem: origem.trim(),
          nex: nexNumero,
          patente,
          status,
        }),
      });
      const dados = await resposta.json();

      if (resposta.ok) {
        router.back();
      } else {
        setMensagem(typeof dados.detail === 'string' ? dados.detail : 'Dados inválidos.');
      }
    } catch {
      setMensagem('Não foi possível conectar à API.');
    } finally {
      setCarregando(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <Stack.Screen options={{ headerShown: false }} />

      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>ORDO REALITAS</Text>
        <Text style={styles.subtitle}>REGISTRO DE AGENTE</Text>

        <View style={styles.form}>
          <Text style={styles.label}>NOME</Text>
          <TextInput
            style={styles.input}
            value={nome}
            onChangeText={setNome}
            placeholder="Nome do agente"
            placeholderTextColor="#666"
          />

          <Text style={styles.label}>CLASSE</Text>
          <Opcoes opcoes={CLASSES} valor={classe} onSelecionar={setClasse} />

          <Text style={styles.label}>ORIGEM</Text>
          <TextInput
            style={styles.input}
            value={origem}
            onChangeText={setOrigem}
            placeholder="Ex.: Acadêmico, Policial..."
            placeholderTextColor="#666"
          />

          <Text style={styles.label}>NEX (%)</Text>
          <TextInput
            style={styles.input}
            value={nex}
            onChangeText={setNex}
            placeholder="0 a 99"
            placeholderTextColor="#666"
            keyboardType="numeric"
          />

          <Text style={styles.label}>PATENTE</Text>
          <Opcoes opcoes={PATENTES} valor={patente} onSelecionar={setPatente} />

          <Text style={styles.label}>STATUS</Text>
          <Opcoes opcoes={STATUS} valor={status} onSelecionar={setStatus} />

          <TouchableOpacity
            style={[styles.button, carregando && styles.buttonDisabled]}
            onPress={handleRegistrar}
            disabled={carregando}
          >
            <Text style={styles.buttonText}>
              {carregando ? 'REGISTRANDO...' : 'REGISTRAR AGENTE'}
            </Text>
          </TouchableOpacity>

          {mensagem !== '' && <Text style={styles.mensagemErro}>{mensagem}</Text>}
        </View>

        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.link}>Cancelar e voltar ao painel</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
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
  form: {
    backgroundColor: '#161616',
    borderWidth: 1,
    borderColor: '#2a2a2a',
    borderLeftColor: '#B51F24',
    borderLeftWidth: 3,
    borderRadius: 4,
    padding: 20,
  },
  label: {
    color: '#aaa',
    fontSize: 11,
    letterSpacing: 2,
    marginBottom: 6,
  },
  input: {
    backgroundColor: '#0a0a0a',
    borderWidth: 1,
    borderColor: '#333',
    borderRadius: 4,
    color: '#eee',
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 18,
  },
  opcoes: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 10,
  },
  chip: {
    borderWidth: 1,
    borderColor: '#333',
    borderRadius: 4,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginRight: 8,
    marginBottom: 8,
  },
  chipAtivo: {
    borderColor: '#B51F24',
    backgroundColor: '#B51F24',
  },
  chipTexto: {
    color: '#aaa',
    fontSize: 12,
  },
  chipTextoAtivo: {
    color: '#fff',
    fontWeight: 'bold',
  },
  button: {
    backgroundColor: '#B51F24',
    paddingVertical: 14,
    borderRadius: 4,
    alignItems: 'center',
    marginTop: 12,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
    letterSpacing: 3,
  },
  mensagemErro: {
    color: '#ff5252',
    textAlign: 'center',
    marginTop: 16,
    fontSize: 13,
  },
  link: {
    color: '#888',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 24,
    letterSpacing: 1,
  },
});