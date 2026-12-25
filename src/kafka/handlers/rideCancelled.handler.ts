import { EachMessagePayload } from "kafkajs";
import prisma from "../../config/database.js";
import { availability } from "@prisma/client";

async function rideCancelledHandler({ message }: EachMessagePayload) {
    try {
        const { rideData } = JSON.parse(message.value!.toString());
        const captainId = rideData?.captainId;

        // no captain had accepted the ride yet
        if (!captainId) return;

        await prisma.captains.update({
            where: {
                captainId: captainId
            },
            data: {
                is_available: availability.AVAILABLE
            }
        })

    } catch (error) {
        throw new Error("Error in getting ride-cancelled handler(captain): " + (error as Error).message);
    }
}

export default rideCancelledHandler;