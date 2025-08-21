// Importações dos módulos específicos
import { createLoginFormService } from "./services/loginForm.js";
import { createInputEffects } from "./components/inputEffects.js";
import { createPasswordToggle } from "./components/passwordToggle.js";

// Armazena as funções de cleanup para limpar recursos quando necessário
let cleanupFunctions = [];

// Função principal de inicialização
const initializeLoginSystem = () => {
  try {
    // Inicializa o serviço de formulário de login
    const loginFormCleanup = createLoginFormService("#loginForm");
    cleanupFunctions.push(loginFormCleanup);

    // Inicializa os efeitos visuais dos inputs
    const inputEffects = createInputEffects('input[type="email"], input[type="password"]');
    cleanupFunctions.push(inputEffects.destroy);

    // Inicializa o toggle de visibilidade da senha
    const passwordToggle = createPasswordToggle({
      toggleButtonId: "togglePassword",
      passwordInputId: "password",
      eyeIconId: "eyeIcon",
      eyeOffIconId: "eyeOffIcon"
    });
    cleanupFunctions.push(passwordToggle.destroy);

    // Retorna funções utilitárias para uso externo se necessário
    return {
      inputEffects,
      passwordToggle,
      cleanup: cleanupAll
    };
  } catch (error) {
    console.error("Erro ao inicializar sistema de login:", error);
    return null;
  }
};

// Função para limpar todos os recursos
const cleanupAll = () => {
  cleanupFunctions.forEach(cleanup => {
    if (typeof cleanup === 'function') {
      cleanup();
    }
  });
  cleanupFunctions = [];
  console.log("Recursos do sistema de login limpos");
};

// Inicialização quando o DOM estiver carregado
document.addEventListener("DOMContentLoaded", initializeLoginSystem);

// Cleanup quando a página for descarregada
window.addEventListener("beforeunload", cleanupAll);

// Exporta as funções para uso externo se necessário
export { initializeLoginSystem, cleanupAll };