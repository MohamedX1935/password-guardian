import { useState } from "react";
import { analyzePassword } from "./utils/passwordUtils";
import { Eye, EyeOff, Shield, AlertTriangle, CheckCircle, Info } from "lucide-react";

function App() {
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [results, setResults] = useState(null);

  const handleAnalyze = () => {
    if (password.trim()) {
      setResults(analyzePassword(password));
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      handleAnalyze();
    }
  };

  // Couleur de la barre de progression selon le niveau
  const getProgressColor = (levelColor) => {
    switch (levelColor) {
      case "destructive": return "bg-destructive";
      case "warning": return "bg-amber-500";
      case "medium": return "bg-yellow-500";
      case "success": return "bg-emerald-500";
      default: return "bg-muted";
    }
  };

  // Icône selon le niveau
  const getLevelIcon = (levelColor) => {
    switch (levelColor) {
      case "destructive": return <AlertTriangle className="w-5 h-5 text-destructive" />;
      case "warning": return <AlertTriangle className="w-5 h-5 text-amber-500" />;
      case "medium": return <Info className="w-5 h-5 text-yellow-500" />;
      case "success": return <CheckCircle className="w-5 h-5 text-emerald-500" />;
      default: return <Info className="w-5 h-5 text-muted-foreground" />;
    }
  };

  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
            <Shield className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-3xl font-bold text-foreground mb-2">
            Analyseur de Mot de Passe
          </h1>
          <p className="text-muted-foreground">
            Évaluez la robustesse de votre mot de passe
          </p>
        </div>

        {/* Input Section */}
        <div className="bg-card rounded-lg p-6 shadow-md mb-6">
          <label className="block text-sm font-medium text-foreground mb-2">
            Mot de passe à analyser
          </label>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Entrez votre mot de passe..."
                className="w-full px-4 py-3 pr-12 rounded-lg border border-input bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
            <button
              onClick={handleAnalyze}
              disabled={!password.trim()}
              className="px-6 py-3 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Analyser
            </button>
          </div>
        </div>

        {/* Results Section */}
        {results && (
          <div className="space-y-4">
            {/* Score Card */}
            <div className="bg-card rounded-lg p-6 shadow-md">
              <div className="flex items-center gap-3 mb-4">
                {getLevelIcon(results.levelColor)}
                <div>
                  <h2 className="text-xl font-bold text-foreground">
                    Score: {results.score}/100
                  </h2>
                  <p className={`font-medium ${
                    results.levelColor === "destructive" ? "text-destructive" :
                    results.levelColor === "warning" ? "text-amber-500" :
                    results.levelColor === "medium" ? "text-yellow-600" :
                    "text-emerald-500"
                  }`}>
                    Niveau: {results.level}
                  </p>
                </div>
              </div>
              
              {/* Progress Bar */}
              <div className="h-3 bg-muted rounded-full overflow-hidden">
                <div 
                  className={`h-full transition-all duration-500 ${getProgressColor(results.levelColor)}`}
                  style={{ width: `${results.score}%` }}
                />
              </div>
            </div>

            {/* Characteristics */}
            <div className="bg-card rounded-lg p-6 shadow-md">
              <h3 className="text-lg font-semibold text-foreground mb-4">Caractéristiques</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div className="bg-background rounded-lg p-3 text-center">
                  <p className="text-2xl font-bold text-primary">{results.length}</p>
                  <p className="text-sm text-muted-foreground">Longueur</p>
                </div>
                <Indicator label="Minuscules" active={results.hasLowercase} />
                <Indicator label="Majuscules" active={results.hasUppercase} />
                <Indicator label="Chiffres" active={results.hasDigits} />
                <Indicator label="Symboles" active={results.hasSymbols} />
                <div className="bg-background rounded-lg p-3 text-center">
                  <p className="text-2xl font-bold text-primary">{results.characterSetSize}</p>
                  <p className="text-sm text-muted-foreground">Jeu de car.</p>
                </div>
              </div>
            </div>

            {/* Entropy */}
            <div className="bg-card rounded-lg p-6 shadow-md">
              <h3 className="text-lg font-semibold text-foreground mb-4">Entropie</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-background rounded-lg p-4">
                  <p className="text-sm text-muted-foreground">Entropie brute</p>
                  <p className="text-xl font-bold text-foreground">{results.rawEntropyBits} bits</p>
                </div>
                <div className="bg-background rounded-lg p-4">
                  <p className="text-sm text-muted-foreground">Entropie effective</p>
                  <p className="text-xl font-bold text-primary">{results.effectiveEntropyBits} bits</p>
                </div>
              </div>
            </div>

            {/* Alerts */}
            {results.findings.length > 0 && (
              <div className="bg-card rounded-lg p-6 shadow-md">
                <h3 className="text-lg font-semibold text-foreground mb-4">
                  Alertes détectées ({results.findings.length})
                </h3>
                <ul className="space-y-2">
                  {results.findings.map((finding, index) => (
                    <li key={index} className="flex items-start gap-2 text-sm">
                      <AlertTriangle className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" />
                      <span className="text-foreground">{finding.message}</span>
                      <span className="text-muted-foreground">(-{finding.penaltyBits} bits)</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Crack Time */}
            <div className="bg-card rounded-lg p-6 shadow-md">
              <h3 className="text-lg font-semibold text-foreground mb-4">Temps de craquage estimé</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left py-2 px-3 text-muted-foreground font-medium">Scénario</th>
                      <th className="text-left py-2 px-3 text-muted-foreground font-medium">Vitesse</th>
                      <th className="text-left py-2 px-3 text-muted-foreground font-medium">Temps estimé</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-border">
                      <td className="py-3 px-3 text-foreground">Online limité</td>
                      <td className="py-3 px-3 text-muted-foreground">10 essais/s</td>
                      <td className="py-3 px-3 font-medium text-foreground">{results.timeOnline}</td>
                    </tr>
                    <tr>
                      <td className="py-3 px-3 text-foreground">Offline rapide</td>
                      <td className="py-3 px-3 text-muted-foreground">100M essais/s</td>
                      <td className="py-3 px-3 font-medium text-foreground">{results.timeOffline}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Suggestions */}
            {results.suggestions.length > 0 && (
              <div className="bg-card rounded-lg p-6 shadow-md">
                <h3 className="text-lg font-semibold text-foreground mb-4">Suggestions</h3>
                <ul className="space-y-2">
                  {results.suggestions.map((suggestion, index) => (
                    <li key={index} className="flex items-start gap-2 text-sm">
                      <CheckCircle className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                      <span className="text-foreground">{suggestion}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Disclaimer */}
            <p className="text-xs text-muted-foreground text-center px-4">
              Ces valeurs sont des estimations pédagogiques. Elles dépendent du contexte réel 
              (protections, hash, matériel).
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

// Composant indicateur simple
function Indicator({ label, active }) {
  return (
    <div className={`rounded-lg p-3 text-center transition-colors ${
      active ? "bg-emerald-500/10" : "bg-background"
    }`}>
      <p className={`text-lg font-bold ${active ? "text-emerald-500" : "text-muted"}`}>
        {active ? "✓" : "✗"}
      </p>
      <p className="text-sm text-muted-foreground">{label}</p>
    </div>
  );
}

export default App;
