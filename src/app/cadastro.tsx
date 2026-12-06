import { Stack, useRouter } from 'expo-router';
import { useState } from 'react';
import {
    KeyboardAvoidingView,
    Platform,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { API_URL } from '../constants/api';

export default function CadastroScreen() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [senha, setSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');
  const [mensagem, setMensagem] = useState('');
  const [erro, setErro] = useState(false);
  const [carregando, setCarregando] = useState(false);

  async function handleCadastrar() {
    setMensagem('');

    if (!username || !senha || !confirmarSenha) {
      setErro(true);
      setMensagem('Preencha todos os campos.');
      return;
    }

    if (senha !== confirmarSenha) {
      setErro(true);
      setMensagem('As senhas não coincidem.');
      return;
    }

    setCarregando(true);
    try {
      const resposta = await fetch(`${API_URL}/cadastro`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, senha }),
      });
      const dados = await resposta.json();

      if (resposta.ok) {
        setErro(false);
        setMensagem(dados.mensagem);
        setUsername('');
        setSenha('');
        setConfirmarSenha('');
      } else {
        setErro(true);
        setMensagem(dados.detail ?? 'Erro ao cadastrar.');
      }
    } catch {
      setErro(true);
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

      <Text style={styles.title}>ORDO REALITAS</Text>
      <Text style={styles.subtitle}>SOLICITAÇÃO DE ACESSO</Text>

      <View style={styles.form}>
        <Text style={styles.label}>AGENTE</Text>
        <TextInput
          style={styles.input}
          value={username}
          onChangeText={setUsername}
          placeholder="Nome de usuário"
          placeholderTextColor="#666"
          autoCapitalize="none"
          autoCorrect={false}
        />

        <Text style={styles.label}>SENHA</Text>
        <TextInput
          style={styles.input}
          value={senha}
          onChangeText={setSenha}
          placeholder="Senha"
          placeholderTextColor="#666"
          secureTextEntry
          autoCapitalize="none"
        />

        <Text style={styles.label}>CONFIRMAR SENHA</Text>
        <TextInput
          style={styles.input}
          value={confirmarSenha}
          onChangeText={setConfirmarSenha}
          placeholder="Repita a senha"
          placeholderTextColor="#666"
          secureTextEntry
          autoCapitalize="none"
        />

        <TouchableOpacity
          style={[styles.button, carregando && styles.buttonDisabled]}
          onPress={handleCadastrar}
          disabled={carregando}
        >
          <Text style={styles.buttonText}>
            {carregando ? 'CADASTRANDO...' : 'CADASTRAR'}
          </Text>
        </TouchableOpacity>

        {mensagem !== '' && (
          <Text style={[styles.mensagem, erro ? styles.mensagemErro : styles.mensagemOk]}>
            {mensagem}
          </Text>
        )}
      </View>

      <TouchableOpacity onPress={() => router.replace('/login')}>
        <Text style={styles.link}>Já tenho acesso: voltar ao login</Text>
      </TouchableOpacity>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#111111',
    justifyContent: 'center',
    padding: 28,
  },
  title: {
    color: '#B51F24',
    fontSize: 32,
    fontWeight: 'bold',
    letterSpacing: 4,
    textAlign: 'center',
  },
  subtitle: {
    color: '#888',
    fontSize: 13,
    letterSpacing: 3,
    textAlign: 'center',
    marginTop: 6,
    marginBottom: 40,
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
  button: {
    backgroundColor: '#B51F24',
    paddingVertical: 14,
    borderRadius: 4,
    alignItems: 'center',
    marginTop: 4,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
    letterSpacing: 3,
  },
  mensagem: {
    textAlign: 'center',
    marginTop: 16,
    fontSize: 13,
  },
  mensagemOk: {
    color: '#4caf50',
  },
  mensagemErro: {
    color: '#ff5252',
  },
  link: {
    color: '#888',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 24,
    letterSpacing: 1,
  },
});