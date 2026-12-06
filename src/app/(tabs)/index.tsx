import { Link } from 'expo-router';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function HomeScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>ORDO REALITAS</Text>

      <Text style={styles.subtitulo}>
        SISTEMA DE GERENCIAMENTO DE AGENTES
      </Text>

      <View style={styles.linha} />

      <Text style={styles.mensagem}>
        BEM-VINDO À ORGANIZAÇÃO
      </Text>

      <Text style={styles.descricao}>
        A realidade é nossa responsabilidade.
      </Text>

      <Link href="/login" asChild>
        <TouchableOpacity style={styles.botao}>
          <Text style={styles.botaoTexto}>ACESSAR SISTEMA</Text>
        </TouchableOpacity>
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#111111',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 25,
  },

  titulo: {
    color: '#B51F24',
    fontSize: 32,
    fontWeight: 'bold',
    letterSpacing: 3,
  },

  subtitulo: {
    color: '#AAAAAA',
    fontSize: 11,
    letterSpacing: 2,
    marginTop: 12,
    textAlign: 'center',
  },

  linha: {
    width: 100,
    height: 2,
    backgroundColor: '#B51F24',
    marginVertical: 30,
  },

  mensagem: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },

  descricao: {
    color: '#888888',
    fontSize: 13,
    marginTop: 10,
  },

  botao: {
    borderWidth: 1,
    borderColor: '#B51F24',
    borderRadius: 4,
    paddingVertical: 12,
    paddingHorizontal: 32,
    marginTop: 40,
  },

  botaoTexto: {
    color: '#B51F24',
    fontWeight: 'bold',
    letterSpacing: 3,
    fontSize: 13,
  },
});