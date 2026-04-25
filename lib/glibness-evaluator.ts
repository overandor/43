export type GlibnessVerdict =
  | "LOW_GLIBNESS"
  | "MODERATE_GLIBNESS"
  | "HIGH_GLIBNESS"
  | "SEMANTIC_COLLAPSE"

export interface GlibnessEvaluationInput {
  originalConceptualSpecification: string
  implementationCode: string
  declaredPrimitive: string
  expectedBehaviors: string[]
  actualBehaviors: string[]
  testResults: string[]
  semanticInvariants: string[]
}

export interface GlibnessEvaluationOutput {
  glibness_score: number
  verdict: GlibnessVerdict
  semantic_fidelity_score: number
  implementation_depth_score: number
  primitive_preservation_score: number
  drift_vectors: string[]
  missing_mechanisms: string[]
  false_claims: string[]
  scaffold_ratio: number
  executable_truth_rating: number
  required_corrections: string[]
  corrected_architecture: {
    required_components: string[]
    required_invariants: string[]
    required_failure_states: string[]
  }
  corrected_code_plan: string[]
}

type MechanismCheck = {
  key: string
  label: string
  required: boolean
  hits: string[]
}

const REQUIRED_MECHANISMS: Array<Omit<MechanismCheck, "hits">> = [
  { key: "verify", label: "value-density verification", required: true },
  { key: "mint", label: "mint lifecycle", required: true },
  { key: "burn", label: "burn lifecycle", required: true },
  { key: "redeem", label: "redeem/claim settlement", required: true },
  { key: "transfer", label: "transferability constraints", required: true },
  { key: "settle", label: "settlement accounting", required: true },
  { key: "quote", label: "pricing or routing quote semantics", required: true },
  { key: "invariant", label: "invariant checks", required: true },
  { key: "dollar", label: "dollar-denominated accounting", required: true },
]

const SCORE_ONLY_PATTERNS = [
  /score/gi,
  /ratio/gi,
  /metadata/gi,
  /estimate/gi,
]

const HOLLOW_TOKEN_PATTERNS = [/token/gi, /liquidity/gi, /value density/gi]

const clamp = (n: number, min = 0, max = 1) => Math.min(max, Math.max(min, n))

const round = (n: number) => Number(n.toFixed(4))

function normalizedComplexity(spec: string): number {
  const words = spec.trim().split(/\s+/).filter(Boolean).length
  return clamp(words / 300, 0.5, 2)
}

function countMentions(text: string, key: string): number {
  const regex = new RegExp(`\\b${key}\\b`, "gi")
  return (text.match(regex) || []).length
}

function gatherMechanisms(code: string): MechanismCheck[] {
  return REQUIRED_MECHANISMS.map((m) => {
    const hits = Array.from(new Set([countMentions(code, m.key)]))
      .filter((v) => v > 0)
      .map((v) => `${m.key}:${v}`)

    return {
      ...m,
      hits,
    }
  })
}

function detectScaffoldSignals(code: string): number {
  const stubSignals = [
    /TODO/gi,
    /placeholder/gi,
    /mock/gi,
    /console\.log/gi,
    /return\s+\{\s*\}/gi,
    /throw\s+new\s+Error\(['\"]not implemented/gi,
  ]

  return stubSignals.reduce((acc, pattern) => acc + (code.match(pattern)?.length || 0), 0)
}

function determineVerdict(glibnessScore: number): GlibnessVerdict {
  if (glibnessScore < 0.2) return "LOW_GLIBNESS"
  if (glibnessScore < 0.45) return "MODERATE_GLIBNESS"
  if (glibnessScore < 0.75) return "HIGH_GLIBNESS"
  return "SEMANTIC_COLLAPSE"
}

export function evaluateGlibness(input: GlibnessEvaluationInput): GlibnessEvaluationOutput {
  const code = input.implementationCode || ""
  const spec = input.originalConceptualSpecification || ""
  const primitive = input.declaredPrimitive || ""

  const mechanisms = gatherMechanisms(code)
  const requiredMechanisms = mechanisms.filter((m) => m.required)
  const implementedMechanisms = requiredMechanisms.filter((m) => m.hits.length > 0)
  const missingMechanisms = requiredMechanisms
    .filter((m) => m.hits.length === 0)
    .map((m) => m.label)

  const hasPrimitiveLiteral = /value density is liquidity/i.test(primitive)
  const primitiveInvariantMentioned = input.semanticInvariants.some((inv) => /liquidity/i.test(inv) && /value density/i.test(inv))
  const preservesPrimitive = hasPrimitiveLiteral && primitiveInvariantMentioned && missingMechanisms.length <= 2

  const expectedSet = new Set(input.expectedBehaviors.map((b) => b.trim().toLowerCase()).filter(Boolean))
  const actualSet = new Set(input.actualBehaviors.map((b) => b.trim().toLowerCase()).filter(Boolean))

  const driftVectors: string[] = []
  expectedSet.forEach((behavior) => {
    if (!actualSet.has(behavior)) {
      driftVectors.push(`Expected behavior not observed: ${behavior}`)
    }
  })

  const falseClaims: string[] = []
  const behaviorCorpus = `${input.actualBehaviors.join(" ")} ${input.testResults.join(" ")}`.toLowerCase()
  if (behaviorCorpus.includes("liquidity") && !/(mint|burn|redeem|settle|transfer)/i.test(code)) {
    falseClaims.push("Implementation claims liquidity without executable liquidity lifecycle mechanics")
  }

  const scorePatternHits = SCORE_ONLY_PATTERNS.reduce((acc, p) => acc + (code.match(p)?.length || 0), 0)
  const tokenPatternHits = HOLLOW_TOKEN_PATTERNS.reduce((acc, p) => acc + (code.match(p)?.length || 0), 0)
  if (scorePatternHits > 0 && tokenPatternHits > 0 && implementedMechanisms.length < 4) {
    falseClaims.push("Language suggests tokenized value density, but code resembles score scaffolding")
  }

  const scaffoldSignals = detectScaffoldSignals(code)
  const implementationShallowness = clamp(1 - implementedMechanisms.length / requiredMechanisms.length)
  const semanticDrift = clamp(driftVectors.length / Math.max(1, expectedSet.size))
  const missingMechanismWeight = clamp(missingMechanisms.length / requiredMechanisms.length)
  const untestedClaims = clamp(
    (falseClaims.length + Math.max(0, expectedSet.size - input.testResults.length)) /
      Math.max(1, expectedSet.size + falseClaims.length),
  )

  const explanationConfidence = clamp(0.5 + tokenPatternHits / 20)
  const conceptualComplexity = normalizedComplexity(spec)

  const glibnessScore = clamp(
    explanationConfidence *
      conceptualComplexity *
      Math.max(0.1, implementationShallowness) *
      Math.max(0.1, semanticDrift || (preservesPrimitive ? 0.15 : 0.55)) *
      Math.max(0.1, missingMechanismWeight) *
      Math.max(0.1, untestedClaims),
  )

  const semanticFidelityScore = clamp(
    input.semanticInvariants.length === 0
      ? 0
      : input.semanticInvariants.filter((inv) => /value density/i.test(inv) || /liquidity/i.test(inv)).length /
          input.semanticInvariants.length,
  )

  const implementationDepthScore = clamp(implementedMechanisms.length / requiredMechanisms.length)

  const primitivePreservationScore = clamp(
    input.semanticInvariants.length === 0
      ? 0
      : input.semanticInvariants.filter((inv) => /preserve|must|invariant/i.test(inv)).length /
          input.semanticInvariants.length,
  )

  const scaffoldRatio = clamp(scaffoldSignals / Math.max(1, code.split(/\n/).length / 10))

  const executableTruthRating = clamp(
    (semanticFidelityScore + implementationDepthScore + primitivePreservationScore) / 3 - glibnessScore / 2,
  )

  if (!hasPrimitiveLiteral) {
    driftVectors.push('Declared primitive diverges from required primitive: "Value Density is liquidity."')
  }

  if (!preservesPrimitive) {
    driftVectors.push("Primitive is not preserved end-to-end from verification through settlement")
  }

  const requiredCorrections = [
    ...missingMechanisms.map((m) => `Implement ${m} with executable state transitions and failure modes`),
    ...(primitiveInvariantMentioned
      ? []
      : ["Add semantic invariant explicitly binding verified value density to liquid token state"]),
    ...(input.testResults.length === 0
      ? ["Add tests proving mint/burn/redeem/settle invariants and anti-fraud constraints"]
      : []),
  ]

  const correctedArchitecture = {
    required_components: [
      "ValueDensityVerifier",
      "LiquidityMintEngine",
      "TransferConstraintEngine",
      "SettlementAndRedemptionEngine",
      "InvariantMonitor",
      "FailureStateRegistry",
    ],
    required_invariants: [
      "No mint without verification proof",
      "Dollar-denominated liability equals circulating liquid claims after settlement lag adjustment",
      "Burn and redeem paths reduce outstanding liquidity object supply",
      "Transfer blocked when provenance or compliance checks fail",
    ],
    required_failure_states: [
      "UNVERIFIED_DENSITY",
      "INSUFFICIENT_COLLATERAL",
      "INVALID_TRANSFER_ROUTE",
      "SETTLEMENT_FAILURE",
      "REDEMPTION_WINDOW_CLOSED",
    ],
  }

  const correctedCodePlan = [
    "Define strongly typed domain models separating score, claim, token, and certificate semantics",
    "Implement verification endpoint that emits signed verification receipts before mint",
    "Implement mint/burn/redeem/transfer/settle command handlers with persisted state transitions",
    "Implement invariant checks run both pre- and post-transaction",
    "Add integration tests for lifecycle transitions and attack cases (fake density, replay mint, invalid redeem)",
    "Expose deterministic error codes and structured failure payloads for all rejection states",
  ]

  return {
    glibness_score: round(glibnessScore),
    verdict: determineVerdict(glibnessScore),
    semantic_fidelity_score: round(semanticFidelityScore),
    implementation_depth_score: round(implementationDepthScore),
    primitive_preservation_score: round(primitivePreservationScore),
    drift_vectors: driftVectors,
    missing_mechanisms: missingMechanisms,
    false_claims: falseClaims,
    scaffold_ratio: round(scaffoldRatio),
    executable_truth_rating: round(executableTruthRating),
    required_corrections: Array.from(new Set(requiredCorrections)),
    corrected_architecture: correctedArchitecture,
    corrected_code_plan: correctedCodePlan,
  }
}
