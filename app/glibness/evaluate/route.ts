import { NextResponse } from "next/server"
import { z } from "zod"

import { evaluateGlibness } from "@/lib/glibness-evaluator"

const evaluationInputSchema = z.object({
  original_conceptual_specification: z.string().min(1).optional(),
  originalConceptualSpecification: z.string().min(1).optional(),
  implementation_code: z.string().min(1).optional(),
  implementationCode: z.string().min(1).optional(),
  declared_primitive: z.string().min(1).optional(),
  declaredPrimitive: z.string().min(1).optional(),
  expected_behaviors: z.array(z.string()).optional(),
  expectedBehaviors: z.array(z.string()).optional(),
  actual_behaviors: z.array(z.string()).optional(),
  actualBehaviors: z.array(z.string()).optional(),
  test_results: z.array(z.string()).optional(),
  testResults: z.array(z.string()).optional(),
  semantic_invariants: z.array(z.string()).optional(),
  semanticInvariants: z.array(z.string()).optional(),
})

function requiredString(
  primary: string | undefined,
  fallback: string | undefined,
  field: string,
): string {
  const value = primary ?? fallback
  if (!value || value.trim().length === 0) {
    throw new Error(`Missing required field: ${field}`)
  }
  return value
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const parsed = evaluationInputSchema.parse(body)

    const result = evaluateGlibness({
      originalConceptualSpecification: requiredString(
        parsed.original_conceptual_specification,
        parsed.originalConceptualSpecification,
        "original_conceptual_specification",
      ),
      implementationCode: requiredString(
        parsed.implementation_code,
        parsed.implementationCode,
        "implementation_code",
      ),
      declaredPrimitive: requiredString(parsed.declared_primitive, parsed.declaredPrimitive, "declared_primitive"),
      expectedBehaviors: parsed.expected_behaviors ?? parsed.expectedBehaviors ?? [],
      actualBehaviors: parsed.actual_behaviors ?? parsed.actualBehaviors ?? [],
      testResults: parsed.test_results ?? parsed.testResults ?? [],
      semanticInvariants: parsed.semantic_invariants ?? parsed.semanticInvariants ?? [],
    })

    return NextResponse.json(result)
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          error: "INVALID_REQUEST",
          message: "Request body validation failed",
          details: error.issues,
        },
        { status: 400 },
      )
    }

    return NextResponse.json(
      {
        error: "EVALUATION_FAILED",
        message: error instanceof Error ? error.message : "Unknown evaluation error",
      },
      { status: 400 },
    )
  }
}
