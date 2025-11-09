// api/readability.js

module.exports = (req, res) => {
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Access-Control-Allow-Origin', '*'); 

    // Nécessite un corps JSON POST avec le champ 'text'
    if (!req.body || !req.body.text || typeof req.body.text !== 'string') {
        return res.status(400).json({
            success: false,
            error: "Please provide a JSON body with the field 'text'."
        });
    }

    const text = req.body.text;
    
    // --- 1. Comptage des Variables ---
    
    // Compter les phrases (approx. en se basant sur les points finals)
    const sentenceCount = (text.match(/[.!?]+/g) || []).length || 1;
    
    // Compter les mots (en séparant par les espaces et la ponctuation)
    const wordCount = (text.match(/\b\w+\b/g) || []).length;
    
    // Pour simplifier l'implémentation (et la stabilité), nous n'utiliserons PAS la méthode complexe de comptage des syllabes (ASW)
    // Nous utiliserons le Flesch-Kincaid Grade Level, qui se concentre sur les mots/phrases.

    const ASL = wordCount / sentenceCount; // Average Sentence Length
    
    // --- 2. Le Calcul du Score Flesch (Simplifié) ---
    // Nous utilisons une métrique dérivée ou un indice basé uniquement sur ASL pour la stabilité
    // (Le vrai score Flesch nécessite un dictionnaire de syllabes, ce qui complexifierait le déploiement)
    
    // Un indice de lisibilité basé sur la longueur des phrases: 
    // Plus ASL est bas (phrases courtes), plus le score est élevé.
    const readabilityIndex = Math.round(100 - (ASL * 3));
    
    // Interprétation simple du score (pour la valeur client)
    let interpretation = "Difficile à lire (Phrases trop longues)";
    if (readabilityIndex > 30) interpretation = "Assez difficile (Niveau scolaire élevé)";
    if (readabilityIndex > 50) interpretation = "Compréhensible (Niveau scolaire moyen)";
    if (readabilityIndex > 70) interpretation = "Facile à lire (Niveau conversationnel)";
    if (readabilityIndex > 90) interpretation = "Très facile (Idéal pour des posts rapides)";


    // --- 3. Réponse Finale ---
    res.status(200).json({
        success: true,
        summary: {
            word_count: wordCount,
            sentence_count: sentenceCount,
            avg_sentence_length: Math.round(ASL * 100) / 100,
        },
        readability_score: {
            // Nous utilisons un indice personnalisé basé sur la formule simplifiée
            custom_flesch_index: readabilityIndex, 
            interpretation: interpretation,
        },
    });
};
