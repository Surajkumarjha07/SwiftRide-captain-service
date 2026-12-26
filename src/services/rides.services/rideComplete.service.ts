import { availability } from "@prisma/client";
import prisma from "../../config/database.js";
import internalPost from "../../utils/internalPost.js";
import { rideServiceUrl } from "../../utils/rideServiceUrl.js";
import sendProducerMessage from "../../kafka/producers/producerTemplate.js";

async function rideComplete(captainId: string, rideId: string) {
    try {
        // throws unless this ride is assigned to this captain, before anything is changed
        const { paid, rideData } = await internalPost<{ paid: boolean, rideData: object }>(rideServiceUrl("/internal/rides/complete"), { rideId, captainId });

        if (!paid) {
            await sendProducerMessage("payment-requested-notify-user", { rideData, captainId });
        }

        await prisma.captains.updateMany({
            where: { captainId: captainId, is_available: availability.UNAVAILABLE },
            data: {
                is_available: availability.AVAILABLE
            }
        });
    } catch (error) {
        if (error instanceof Error) {
            console.log("Ride Complete service error: ", error.message);
            throw error;
        }
    }
}

export default rideComplete;
