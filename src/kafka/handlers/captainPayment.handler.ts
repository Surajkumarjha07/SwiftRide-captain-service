import { EachMessagePayload } from "kafkajs";
import prisma from "../../config/database.js";
import redis from "../../config/redis.js";

async function captainPaymentHandler({ message }: EachMessagePayload) {
    try {
        const { fare, payment_id, orderId, order, userId, rideId, captainId } = JSON.parse(message.value!.toString());
        const { captainCommission } = order;

        // the event can arrive more than once, and a ride must be credited only once
        const creditKey = `earnings-credited:${rideId}`;
        if (!await redis.set(creditKey, captainId, "EX", 7 * 24 * 60 * 60, "NX")) return;

        try {
            await prisma.captains.update({
                where: {
                    captainId: captainId
                },

                data: {
                    total_earnings: {
                        increment: captainCommission
                    }
                }
            })
        } catch (error) {
            // released, so the redelivered message can try again
            await redis.del(creditKey);
            throw error;
        }

    } catch (error) {
        if (error instanceof Error) {
            throw new Error(`Error in update-captain-payment handler: ${error.message}`);
        }
    }
}

export default captainPaymentHandler;