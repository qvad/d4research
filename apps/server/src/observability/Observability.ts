<<<<<<< a40d32fdc0
=======
import * as HostProcess from "@d4research/shared/HostProcess";
>>>>>>> 0bf265e2ba
import * as HttpObservability from "@d4research/shared/httpObservability";
import { makeLocalFileTracer, makeTraceSink } from "@d4research/shared/observability";
import * as SharedObservability from "@d4research/shared/observability";
import * as OtelEnvironment from "@d4research/shared/otelEnvironment";
<<<<<<< a40d32fdc0
import * as OtlpExporter from "effect/observability/OtlpExporter";
=======
>>>>>>> 0bf265e2ba
import * as Effect from "effect/Effect";
import * as Layer from "effect/Layer";
import * as References from "effect/References";
import * as Tracer from "effect/Tracer";
<<<<<<< a40d32fdc0
=======
import * as OtlpExporter from "effect/observability/OtlpExporter";
import * as OtlpMetrics from "effect/observability/OtlpMetrics";
import * as OtlpTracer from "effect/observability/OtlpTracer";
import * as Statement from "effect/sql/Statement";
>>>>>>> 0bf265e2ba

import * as ServerConfig from "../config.ts";
import * as ResourceAttribution from "../resourceTelemetry/ResourceAttribution.ts";
import * as ServerLogger from "../serverLogger.ts";
import * as BrowserTraceCollector from "./BrowserTraceCollector.ts";

export const layer = Layer.unwrap(
  Effect.gen(function* () {
    const config = yield* ServerConfig.ServerConfig;

    const traces = config.otlpTracesExport;
    // The trace serializer stays in the returned context because the browser
    // trace forwarder exports on the same signal.
    const layerSerialization = SharedObservability.layerOtlpSerialization(traces.protocol);
<<<<<<< a40d32fdc0
=======
    const resource = ServerConfig.otlpResource(config, yield* HostProcess.Hostname);
>>>>>>> 0bf265e2ba
    const attribution = yield* ResourceAttribution.ResourceAttribution;

    const layerTraceReferences = Layer.mergeAll(
      Layer.succeed(Tracer.MinimumTraceLevel, config.traceMinLevel),
      Layer.succeed(References.TracerTimingEnabled, config.traceTimingEnabled),
      // Keeps each SQL statement's span current while it waits for a connection,
      // so the client can record the lock wait on it.
      Layer.succeed(Statement.SpanPropagationEnabled, true),
      HttpObservability.layer,
    );

    const layerTracer = Layer.unwrap(
      Effect.gen(function* () {
        const sink = yield* makeTraceSink({
          filePath: config.serverTracePath,
          maxBytes: config.traceMaxBytes,
          maxFiles: config.traceMaxFiles,
          batchWindowMs: config.traceBatchWindowMs,
          onFlush: (stats) =>
            attribution.record({
              component: "server-trace",
              operation: "append",
              logicalWriteBytes: stats.logicalWriteBytes,
              count: stats.count,
              durationMs: stats.durationMs,
            }),
        });
        const tracer = yield* makeLocalFileTracer({
          filePath: config.serverTracePath,
          maxBytes: config.traceMaxBytes,
          maxFiles: config.traceMaxFiles,
          batchWindowMs: config.traceBatchWindowMs,
          sink,
        });

        return Layer.mergeAll(
          Layer.succeed(Tracer.Tracer, tracer),
          BrowserTraceCollector.layer(sink),
        );
      }),
    ).pipe(Layer.provide(OtlpExporter.layerFlusher), Layer.provideMerge(layerSerialization));

<<<<<<< a40d32fdc0
    // Logged once the server's loggers are installed, so the warnings use them.
=======
    const metricsLayer =
      config.otlpMetricsUrl === undefined
        ? Layer.empty
        : OtlpMetrics.layer({
            url: config.otlpMetricsUrl,
            exportInterval: `${metrics.exportIntervalMs} millis`,
            headers: metrics.headers,
            resource,
          }).pipe(Layer.provide(SharedObservability.layerOtlpSerialization(metrics.protocol)));

>>>>>>> 0bf265e2ba
    const layerOtelWarnings = Layer.effectDiscard(
      Effect.forEach(config.otelEnvironment.warnings, (warning) => Effect.logWarning(warning)),
    );

    return layerOtelWarnings.pipe(
      Layer.provideMerge(Layer.mergeAll(ServerLogger.layer, layerTraceReferences, layerTracer)),
      Layer.provide(
        OtelEnvironment.layerResourceAttributes(config.otelEnvironment.resourceAttributes),
      ),
    );
  }),
);

export const ObservabilityLive = layer;
