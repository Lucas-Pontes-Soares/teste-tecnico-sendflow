/*
Comentando para não subir, pois precisa de um plano pago. Simulando essa lógica no proprio react.

import {onSchedule} from "firebase-functions/v2/scheduler";
import {setGlobalOptions} from "firebase-functions";
import * as admin from "firebase-admin";
import * as logger from "firebase-functions/logger";

admin.initializeApp();

setGlobalOptions({
  maxInstances: 10,
  region: "us-central1",
});

export const processScheduledMessages = onSchedule(
  "every 1 minutes",
  async () => {
    const db = admin.firestore();
    const now = admin.firestore.Timestamp.now();

    try {
      const snapshot = await db.collection("messages")
        .where("isScheduled", "==", true)
        .where("scheduledAt", "<=", now)
        .get();

      if (snapshot.empty) {
        return;
      }

      const batch = db.batch();

      snapshot.docs.forEach((doc) => {
        batch.update(doc.ref, {
          isScheduled: false,
          sentAt: now,
          updatedAt: now,
        });
      });

      await batch.commit();
    } catch (error) {
      logger.error(error);
    }
  });
*/