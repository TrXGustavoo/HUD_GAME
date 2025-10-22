import React, { useState, useEffect } from "react";
import { View, Text, TouchableOpacity, StyleSheet, Dimensions } from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";

// Obtém as dimensões da tela
const { width, height } = Dimensions.get("window");

export default function App() {
  // --- Estados do Componente ---
  const [permission, requestPermission] = useCameraPermissions();
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30); // Tempo de jogo em segundos
  const [gameOver, setGameOver] = useState(false);
  const [targets, setTargets] = useState(generateTargets(3)); // Começa com 3 alvos

  // --- Efeitos (Hooks) ---

  // Cronômetro do Jogo
  useEffect(() => {
    if (gameOver) return; // Para o cronômetro se o jogo acabou
    if (timeLeft <= 0) {
      setGameOver(true); // Fim de jogo quando o tempo acaba
      return;
    }

    // Define um temporizador para diminuir o tempo a cada segundo
    const timer = setTimeout(() => setTimeLeft((t) => t - 1), 1000);
    // Limpa o temporizador se o componente for desmontado
    return () => clearTimeout(timer);
  }, [timeLeft, gameOver]);

  // --- Funções Auxiliares ---

  /**
   * Gera uma lista de alvos em posições aleatórias.
   */
  function generateTargets(num: number) {
    return Array.from({ length: num }).map((_, i) => ({
      id: i,
      x: Math.random() * (width - 80), // Posição X aleatória (descontando largura do alvo)
      y: Math.random() * (height - 200) + 100, // Posição Y aleatória (evitando topo e base)
    }));
  }

  /**
   * Chamada quando um alvo é atingido.
   */
  function handleHit(id: number) {
    if (gameOver) return; // Não faz nada se o jogo acabou
    setScore((s) => s + 1); // Aumenta a pontuação
    // Move o alvo atingido para uma nova posição aleatória
    setTargets((prev) =>
      prev.map((t) =>
        t.id === id
          ? { ...t, x: Math.random() * (width - 80), y: Math.random() * (height - 200) + 100 }
          : t
      )
    );
  }

  /**
   * Reinicia o jogo para o estado inicial.
   */
  function restartGame() {
    setScore(0);
    setTimeLeft(30);
    setGameOver(false);
    setTargets(generateTargets(3)); // Gera novos alvos
  }

  // --- Renderização (Verificação de Permissão) ---

  // Se a permissão ainda não foi verificada
  if (!permission) return <View />;

  // Se a permissão foi negada
  if (!permission.granted) {
    return (
      <View style={styles.center}>
        <Text style={{ marginBottom: 10, textAlign: "center" }}>
          Precisamos da permissão para acessar a câmera
        </Text>
        <TouchableOpacity onPress={requestPermission} style={styles.button}>
          <Text style={{ color: "#fff" }}>Conceder permissão</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // --- Renderização (Jogo Principal) ---

  return (
    <View style={{ flex: 1 }}>
      {/* Fundo da Câmera (simula HUD em RA) */}
      <CameraView style={{ flex: 1 }} facing="back" />

      {/* HUD sobreposto (Placar, Alvos, Tela de Fim de Jogo) */}
      <View style={StyleSheet.absoluteFill}>
        {/* Placar e Tempo */}
        <View style={styles.topBar}>
          <Text style={styles.text}>Pontuação: {score}</Text>
          <Text style={styles.text}>Tempo: {timeLeft}s</Text>
        </View>

        {/* Caixas vermelhas (Alvos) */}
        {!gameOver &&
          targets.map((target) => (
            <TouchableOpacity
              key={target.id}
              style={[styles.target, { left: target.x, top: target.y }]}
              onPress={() => handleHit(target.id)}
            />
          ))}

        {/* Tela de fim de jogo */}
        {gameOver && (
          <View style={styles.center}>
            <Text style={styles.gameOver}> Fim de jogo!</Text>
            <Text style={styles.text}>Pontuação final: {score}</Text>
            <TouchableOpacity onPress={restartGame} style={styles.button}>
              <Text style={{ color: "#fff" }}>Jogar novamente</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </View>
  );
}

// --- Estilos ---
const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: 'rgba(0,0,0,0.5)', // Adiciona um fundo escuro na tela de game over
  },
  button: {
    backgroundColor: "#e74c3c", // Cor vermelha
    padding: 12,
    borderRadius: 8,
    marginTop: 20,
  },
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    marginTop: 40, // Espaçamento do topo (safe area)
  },
  text: {
    fontSize: 20,
    fontWeight: "bold",
    color: "yellow", // Cor amarela para destaque
    textShadowColor: 'rgba(0, 0, 0, 0.75)', // Sombra para legibilidade
    textShadowOffset: { width: -1, height: 1 },
    textShadowRadius: 10
  },
  target: {
    position: "absolute",
    width: 80,
    height: 80,
    backgroundColor: "red",
    borderRadius: 8,
  },
  gameOver: {
    fontSize: 28,
    fontWeight: "bold",
    color: "red",
    marginBottom: 15,
  },
});