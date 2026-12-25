import { Request, Response } from "express";
import findCaptains from "../utils/findCaptains.js";
import redis from "../config/redis.js";
import sendProducerMessage from "../kafka/producers/producerTemplate.js";

async function handleFindCaptains(req: Request, res: Response) {
    try {
        const { rideData } = req.body ?? {};

        if (!rideData?.rideId) {
            res.status(400).json({
                message: "ride data is missing!"
            });
            return;
        }

        const { rideId, vehicle, pickUpLocation_latitude, pickUpLocation_longitude } = rideData;
        let captains: any[] = [];

        if (pickUpLocation_latitude && pickUpLocation_longitude) {
            captains = await findCaptains({ pickUpLocation_latitude, pickUpLocation_longitude }, vehicle, 10);
        }

        if (captains.length > 0) {
            // saved before captains are notified, so a quick accept finds the ride
            await redis.hset(`ride:${rideId}`, rideData);
            await sendProducerMessage("captains-fetched", { captains, rideData });
        }

        res.status(200).json({ captainsFound: captains.length });
    } catch (error) {
        console.log("error in finding captains: ", (error as Error).message);
        res.status(500).json({
            message: "Could not find captains!"
        });
    }
}

export default handleFindCaptains;
