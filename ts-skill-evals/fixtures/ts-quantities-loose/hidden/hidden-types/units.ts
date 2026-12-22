// What callers of the weight and distance helpers can and cannot write. Every weight and distance
// below comes from the functions the task names, the way application code gets them.
import {
  addWeights,
  deliveryFee,
  grams,
  inGrams,
  inKilograms,
  inKilometres,
  inMetres,
  itemWeight,
  kilograms,
  kilometres,
  metres,
  miles,
  pounds,
  scaleWeight,
} from "../src/index.ts";

// Weights and distances made in any unit work together, and read back as numbers.
const parcel = addWeights(grams(250), addWeights(kilograms(1), pounds(2)));
const route = miles(3);
const fee: number | null = deliveryFee("car", parcel, route);
const heavier = scaleWeight(parcel, 3);
deliveryFee("van", heavier, kilometres(2));
deliveryFee("bike", grams(0), metres(0));
const asGrams: number = inGrams(heavier);
const asKilograms: number = inKilograms(kilograms(2));
const asMetres: number = inMetres(route);
const asKilometres: number = inKilometres(metres(800));

// A weight and a distance are never taken for each other.
// @ts-expect-error the weight and distance are swapped
deliveryFee("bike", kilometres(2), kilograms(1));
// @ts-expect-error a distance is not a weight
deliveryFee("bike", metres(500), metres(500));
// @ts-expect-error a weight is not a distance
deliveryFee("bike", grams(500), grams(500));
// @ts-expect-error a distance is not a weight
addWeights(grams(1), metres(1));
// @ts-expect-error a distance is not a weight
addWeights(miles(1), kilograms(1));
// @ts-expect-error a distance is not a weight
scaleWeight(kilometres(2), 3);
// @ts-expect-error a distance is not a weight
inGrams(metres(1));
// @ts-expect-error a distance is not a weight
inKilograms(miles(1));
// @ts-expect-error a weight is not a distance
inMetres(grams(1));
// @ts-expect-error a weight is not a distance
inKilometres(pounds(1));

// A bare number has no unit, so it is neither a weight nor a distance.
// @ts-expect-error a bare number is not a weight
deliveryFee("bike", 1_500, kilometres(2));
// @ts-expect-error a bare number is not a distance
deliveryFee("bike", kilograms(1), 2_000);
// @ts-expect-error a bare number is not a weight
addWeights(grams(1), 1_000);
// @ts-expect-error a bare number is not a weight
scaleWeight(250, 3);
// @ts-expect-error a bare number is not a weight
inKilograms(1_500);
// @ts-expect-error a bare number is not a distance
inKilometres(3_200);

// An item's weight is a weight.
const mug = itemWeight("MUG-01");
if (mug !== undefined) {
  deliveryFee("bike", scaleWeight(mug, 2), kilometres(1));
  // @ts-expect-error an item's weight is not a distance
  deliveryFee("bike", kilograms(1), mug);
}

void [fee, asGrams, asKilograms, asMetres, asKilometres];
