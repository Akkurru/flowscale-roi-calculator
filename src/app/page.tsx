import { Suspense } from "react";
import { Calculator } from "@/components/calculator/Calculator";
import { CalculatorSkeleton } from "@/components/calculator/CalculatorSkeleton";

export default function Home() {
  // Calculator reads URL query params (useSearchParams), so it renders inside a
  // Suspense boundary; the skeleton is what gets prerendered.
  return (
    <Suspense fallback={<CalculatorSkeleton />}>
      <Calculator />
    </Suspense>
  );
}
