import * as AggregationCursor from "effect-mongodb/AggregationCursor"
import * as Collection from "effect-mongodb/Collection"
import * as Db from "effect-mongodb/Db"
import * as MongoClient from "effect-mongodb/MongoClient"
import * as Console from "effect/Console"
import * as Effect from "effect/Effect"
import * as Schema from "effect/Schema"

/**
 * Aggregate
 *
 * Highlights:
 * The `Collection.aggregate` function requires a new schema as a parameter
 * because, in most cases, the aggregation result will differ from the original schema.
 */
const program = Effect.gen(function*() {
  const sourceInstance = yield* MongoClient.connectScoped("mongodb://localhost:27017")
  const sourceDb = MongoClient.db(sourceInstance, "aggregate")
  const sourceCollection = Db.collection(sourceDb, "records", MyType)
  yield* Collection.insertMany(sourceCollection, [
    MyType.makeUnsafe({ id: 1 as any, source: "A" }),
    MyType.makeUnsafe({ id: 2 as any, source: "B" }),
    MyType.makeUnsafe({ id: 3 as any, source: "B" }),
    MyType.makeUnsafe({ id: 4 as any, source: "C" }),
    MyType.makeUnsafe({ id: 5 as any, source: "B" }),
    MyType.makeUnsafe({ id: 6 as any, source: "C" }),
    MyType.makeUnsafe({ id: 7 as any, source: "A" })
  ])

  const items = yield* Collection.aggregate(sourceCollection, MyTypeAggregation, [
    {
      $group: {
        _id: "$source",
        elements: { $addToSet: "$id" }
      }
    },
    {
      $sort: { _id: 1 }
    }
  ]).pipe(AggregationCursor.toArray)

  yield* Console.log(items)
})

const Source = Schema.Literals(["A", "B", "C"])

const MyType = Schema.Struct({
  id: Schema.Int,
  source: Source
})

const MyTypeAggregation = Schema.Struct({
  _id: Source,
  elements: Schema.Array(Schema.Int)
})

await program.pipe(Effect.scoped, Effect.runPromise as any)
