'use client';

export function SafetyWarning() {
  return (
    <div className="mt-6 p-6 bg-gray-900 border border-gray-700 rounded-lg">
      <h3 className="text-lg font-bold text-yellow-400 mb-3">
        ⚠️ Safety & Legal Notice
      </h3>
      <div className="text-sm text-gray-400 space-y-2">
        <p>
          <strong>This tool is for repair purposes only.</strong> Use it to fix your own hardware.
        </p>
        <p>
          <strong>Legal:</strong> Repairing your own console is legal. Cloning someone else's console or using this for piracy is illegal.
        </p>
        <p>
          <strong>Warranty:</strong> Opening your console voids the warranty. Proceed at your own risk.
        </p>
        <p>
          <strong>Support:</strong> For questions, see the full repair guide or ask Dad. 👨‍👦
        </p>
      </div>
    </div>
  );
}





