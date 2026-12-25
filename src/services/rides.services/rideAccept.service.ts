import { availability } from "@prisma/client";
import prisma from "../../config/database.js";
import redis from "../../config/redis.js";
import internalPost from "../../utils/internalPost.js";
import { rideServiceUrl } from "../../utils/rideServiceUrl.js";

async function rideAccept(captainId: string, rideId: string, vehicle: string, vehicle_number: string) {
    const rideData = await redis.hgetall(`ride:${rideId}`);

    rideData.captainId = captainId;
    rideData.vehicle = vehicle;
    rideData.vehicle_number = vehicle_number;

    // throws if the ride is no longer available, before anything else is changed
    await internalPost(rideServiceUrl("/internal/rides/accept"), { captainId, rideData });

    await prisma.captains.updateMany({
        where: { captainId: captainId, is_available: availability.AVAILABLE },
        data: {
            is_available: availability.UNAVAILABLE
        }
    })

    await redis.hset(`rideData:${rideData.userId}`, rideData);
    await redis.hset(`ride:${rideId}`, rideData);
}

export default rideAccept;
