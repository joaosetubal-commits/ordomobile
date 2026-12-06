import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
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

const CORES_STATUS: Record<string, string> = {
  Ativo: '#4caf50',
  Livre: '#2196f3',
  'Em missão': '#ff9800',
  Morto: '#777777',
};

export default function PainelScreen() {
  const router = useRouter();
  const { username } = useLocalSearchParams<{ username: string }>();
  const [agentes, setAgentes] = useState<Agente[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');

  async function carregarAgentes() {
    setCarregando(true);
    setErro('');
    try {
      const resposta = await fetch(`${API_URL}/agentes`);
      const dados = await resposta.json();
      setAgentes(dados);
    } catch {
      setErro('Não foi possível conectar à API.');
    } finally {
      setCarregando(false);
    }
  }

  // Recarrega a lista sempre que a tela aparecer
  useFocusEffect(
    useCallback(() => {
      carregarAgentes();
    }, [])
  );

  function renderAgente({ item }: { item: Agente }) {
    const cor = CORES_STATUS[item.status] ?? '#777777';

    return (
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={() => router.push({ pathname: '/agente', params: { id: String(item.id) } })}
      >
        <View style={[styles.card, { borderLeftColor: cor }]}>
          <View style={styles.cardTopo}>
            <Text style={styles.cardNome}>{item.nome}</Text>
            <Text style={[styles.cardStatus, { color: cor, borderColor: cor }]}>
              {item.status.toUpperCase()}
            </Text>
          </View>
          <Text style={styles.cardInfo}>
            {item.classe} • {item.origem}
          </Text>
          <Text style={styles.cardInfo}>
            NEX {item.nex}% • {item.patente}
          </Text>
          <Text style={styles.cardId}>ID {item.id} • toque para ver a ficha</Text>
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>ORDO REALITAS</Text>
      <Text style={styles.subtitulo}>PAINEL DE AGENTES</Text>
      <Text style={styles.usuario}>Agente logado: {username}</Text>

      <View style={styles.botoes}>
        <TouchableOpacity style={styles.botao} onPress={carregarAgentes}>
          <Text style={styles.botaoTexto}>ATUALIZAR</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.botao, styles.botaoDestaque]}
          onPress={() => router.push('/novo-agente')}
        >
          <Text style={[styles.botaoTexto, styles.botaoTextoDestaque]}>NOVO AGENTE</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.botao} onPress={() => router.replace('/')}>
          <Text style={styles.botaoTexto}>SAIR</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.linha} />

      {carregando ? (
        <ActivityIndicator size="large" color="#B51F24" style={{ marginTop: 40 }} />
      ) : erro !== '' ? (
        <Text style={styles.erro}>{erro}</Text>
      ) : (
        <FlatList
          data={agentes}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderAgente}
          contentContainerStyle={{ paddingBottom: 40 }}
          ListEmptyComponent={
            <Text style={styles.vazio}>Nenhum agente cadastrado.</Text>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#111111',
    paddingTop: 56,
    paddingHorizontal: 20,
  },
  titulo: {
    color: '#B51F24',
    fontSize: 26,
    fontWeight: 'bold',
    letterSpacing: 3,
    textAlign: 'center',
  },
  subtitulo: {
    color: '#AAAAAA',
    fontSize: 11,
    letterSpacing: 2,
    textAlign: 'center',
    marginTop: 8,
  },
  usuario: {
    color: '#888888',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 10,
  },
  botoes: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 10,
    marginTop: 18,
  },
  botao: {
    borderWidth: 1,
    borderColor: '#B51F24',
    borderRadius: 4,
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  botaoDestaque: {
    backgroundColor: '#B51F24',
  },
  botaoTexto: {
    color: '#B51F24',
    fontWeight: 'bold',
    letterSpacing: 2,
    fontSize: 11,
  },
  botaoTextoDestaque: {
    color: '#FFFFFF',
  },
  linha: {
    height: 2,
    backgroundColor: '#B51F24',
    width: 80,
    alignSelf: 'center',
    marginVertical: 22,
  },
  card: {
    backgroundColor: '#161616',
    borderWidth: 1,
    borderColor: '#2a2a2a',
    borderLeftWidth: 3,
    borderRadius: 4,
    padding: 14,
    marginBottom: 12,
  },
  cardTopo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  cardNome: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: 'bold',
    flexShrink: 1,
  },
  cardStatus: {
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 1,
    borderWidth: 1,
    borderRadius: 3,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  cardInfo: {
    color: '#BBBBBB',
    fontSize: 13,
    marginTop: 2,
  },
  cardId: {
    color: '#555555',
    fontSize: 11,
    marginTop: 8,
  },
  vazio: {
    color: '#888888',
    textAlign: 'center',
    marginTop: 40,
  },
  erro: {
    color: '#ff5252',
    textAlign: 'center',
    marginTop: 40,
  },
});