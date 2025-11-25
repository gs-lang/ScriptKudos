import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { ObjectStorageService, ObjectNotFoundError } from "./objectStorage";
import { insertScriptSchema, insertReviewSchema } from "@shared/schema";
import { getUncachableStripeClient, getStripePublishableKey } from "./stripeClient";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get("/api/auth/user", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // User stats route
  app.get("/api/user/stats", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      let stats = await storage.getUserStats(userId);
      
      if (!stats) {
        stats = await storage.createUserStats({
          userId,
          kudosToDistribute: 0,
          reviewsCompleted: 0,
          scriptsUploaded: 0,
          totalKudosReceived: 0,
        });
      }
      
      res.json(stats);
    } catch (error) {
      console.error("Error fetching user stats:", error);
      res.status(500).json({ message: "Failed to fetch user stats" });
    }
  });

  // Review progress route - shows reviews completed for current batch
  app.get("/api/user/review-progress", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      // Get user stats
      let stats = await storage.getUserStats(userId);
      if (!stats) {
        stats = await storage.createUserStats({
          userId,
          kudosToDistribute: 0,
          reviewsCompleted: 0,
          scriptsUploaded: 0,
          totalKudosReceived: 0,
        });
      }
      
      // Get user's scripts to find the pending one
      const userScripts = await storage.getScriptsByUser(userId);
      const pendingScripts = userScripts.filter(s => s.status === "pending_review");
      const oldestPendingScript = pendingScripts[0] || null;
      
      // If no pending scripts, user has nothing to activate
      if (!oldestPendingScript) {
        return res.json({
          pendingScript: null,
          reviewsCompleted: 0,
          reviewsNeeded: 0,
          kudosDistributed: 0,
          kudosRemaining: 0,
          currentBatchReviews: [],
          canActivate: false,
        });
      }
      
      // Get reviews this user has given, with script info (ordered by most recent first)
      const allReviews = await storage.getReviewsByReviewerWithScripts(userId);
      
      // Calculate completed batches based on reviews (each batch = 5 reviews)
      const completedBatches = Math.floor(stats.reviewsCompleted / 5);
      
      // Reviews in current batch = remainder after completed batches
      // Clamp between 0 and 5
      const reviewsInCurrentBatch = Math.min(5, Math.max(0, stats.reviewsCompleted % 5));
      const reviewsNeeded = Math.max(0, 5 - reviewsInCurrentBatch);
      
      // Get the most recent reviews for current batch (take the last N reviews)
      const currentBatchReviews = allReviews.slice(0, reviewsInCurrentBatch);
      
      // Kudos remaining for current batch
      const kudosRemaining = stats.kudosToDistribute;
      const kudosDistributed = Math.max(0, 50 - kudosRemaining);
      
      // Can only activate if:
      // 1. There is a pending script
      // 2. User has completed 5 reviews in this batch (or more total)
      // 3. User has distributed all kudos (kudosToDistribute === 0)
      const hasCompletedBatchReviews = reviewsInCurrentBatch >= 5 || (stats.reviewsCompleted >= 5 && stats.reviewsCompleted % 5 === 0 && completedBatches < pendingScripts.length + userScripts.filter(s => s.status === "active").length);
      const canActivate = oldestPendingScript !== null && 
                          stats.reviewsCompleted >= 5 && 
                          kudosRemaining === 0;
      
      res.json({
        pendingScript: oldestPendingScript,
        reviewsCompleted: reviewsInCurrentBatch,
        reviewsNeeded,
        kudosDistributed,
        kudosRemaining,
        currentBatchReviews: currentBatchReviews.map(r => ({
          id: r.id,
          kudosGiven: r.kudosGiven,
          createdAt: r.createdAt,
          scriptTitle: r.script.title,
          scriptGenre: r.script.genre,
        })),
        canActivate,
      });
    } catch (error) {
      console.error("Error fetching review progress:", error);
      res.status(500).json({ message: "Failed to fetch review progress" });
    }
  });

  // Object storage routes
  app.post("/api/objects/upload", isAuthenticated, async (req, res) => {
    try {
      const objectStorageService = new ObjectStorageService();
      const uploadURL = await objectStorageService.getObjectEntityUploadURL();
      res.json({ uploadURL });
    } catch (error) {
      console.error("Error getting upload URL:", error);
      res.status(500).json({ message: "Failed to get upload URL" });
    }
  });

  app.post("/api/scripts/set-file", isAuthenticated, async (req, res) => {
    try {
      if (!req.body.fileURL) {
        return res.status(400).json({ error: "fileURL is required" });
      }

      const userId = (req as any).user.claims.sub;
      const objectStorageService = new ObjectStorageService();
      const filePath = await objectStorageService.trySetObjectEntityAclPolicy(
        req.body.fileURL,
        {
          owner: userId,
          visibility: "private",
        },
      );

      res.status(200).json({ filePath });
    } catch (error) {
      console.error("Error setting file:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.get("/objects/:objectPath(*)", isAuthenticated, async (req: any, res) => {
    const userId = req.user?.claims?.sub;
    const objectStorageService = new ObjectStorageService();
    try {
      const objectFile = await objectStorageService.getObjectEntityFile(
        req.path,
      );
      const canAccess = await objectStorageService.canAccessObjectEntity({
        objectFile,
        userId: userId,
      });
      if (!canAccess) {
        return res.sendStatus(401);
      }
      objectStorageService.downloadObject(objectFile, res);
    } catch (error) {
      console.error("Error checking object access:", error);
      if (error instanceof ObjectNotFoundError) {
        return res.sendStatus(404);
      }
      return res.sendStatus(500);
    }
  });

  // Payment routes for upload fee
  app.get("/api/upload-payment/status", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const unusedPayment = await storage.getUnusedUploadPayment(userId);
      res.json({
        hasPayment: !!unusedPayment,
        paymentId: unusedPayment?.id || null,
      });
    } catch (error) {
      console.error("Error checking payment status:", error);
      res.status(500).json({ message: "Failed to check payment status" });
    }
  });

  app.post("/api/upload-payment/create-checkout", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const stripe = await getUncachableStripeClient();
      
      // Get the base URL for redirects
      const baseUrl = `${req.protocol}://${req.get('host')}`;
      
      // Create Stripe checkout session for $100
      const session = await stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: [
          {
            price_data: {
              currency: 'usd',
              product_data: {
                name: 'Screenplay Upload Fee',
                description: 'Upload your screenplay and receive 50 kudos to distribute',
              },
              unit_amount: 10000, // $100 in cents
            },
            quantity: 1,
          },
        ],
        mode: 'payment',
        success_url: `${baseUrl}/upload?payment_success=true&session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${baseUrl}/upload?payment_cancelled=true`,
        metadata: {
          userId,
          type: 'upload_fee',
        },
      });

      // Store the pending payment
      await storage.createUploadPayment({
        userId,
        stripeSessionId: session.id,
        amount: 10000,
        status: "pending",
      });

      res.json({ checkoutUrl: session.url, sessionId: session.id });
    } catch (error) {
      console.error("Error creating checkout session:", error);
      res.status(500).json({ message: "Failed to create checkout session" });
    }
  });

  app.post("/api/upload-payment/verify", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { sessionId } = req.body;
      
      if (!sessionId) {
        return res.status(400).json({ message: "Session ID required" });
      }

      // First check that this payment record exists and belongs to this user
      const existingPayment = await storage.getUploadPaymentBySessionId(sessionId);
      if (!existingPayment) {
        return res.status(404).json({ message: "Payment record not found" });
      }
      if (existingPayment.userId !== userId) {
        return res.status(403).json({ message: "Payment does not belong to this user" });
      }
      if (existingPayment.status !== "pending") {
        return res.json({ success: true, message: "Payment already verified" });
      }

      const stripe = await getUncachableStripeClient();
      const session = await stripe.checkout.sessions.retrieve(sessionId);
      
      // Verify session metadata matches the authenticated user
      if (session.metadata?.userId !== userId) {
        return res.status(403).json({ message: "Session does not belong to this user" });
      }
      
      if (session.payment_status === 'paid') {
        // Mark payment as completed
        await storage.markUploadPaymentComplete(sessionId, session.payment_intent as string);
        res.json({ success: true, message: "Payment verified" });
      } else {
        res.json({ success: false, message: "Payment not completed" });
      }
    } catch (error) {
      console.error("Error verifying payment:", error);
      res.status(500).json({ message: "Failed to verify payment" });
    }
  });

  // Kudos purchase routes
  app.get("/api/kudos/balance", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const availableKudos = await storage.getAvailablePurchasedKudos(userId);
      const stats = await storage.getUserStats(userId);
      res.json({
        availableKudos,
        purchasedKudos: stats?.purchasedKudos || 0,
        spentKudos: stats?.spentKudos || 0,
      });
    } catch (error) {
      console.error("Error fetching kudos balance:", error);
      res.status(500).json({ message: "Failed to fetch kudos balance" });
    }
  });

  app.post("/api/kudos/purchase/create-checkout", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { kudosAmount } = req.body;

      if (!kudosAmount || kudosAmount < 5 || kudosAmount > 1000) {
        return res.status(400).json({ message: "Kudos amount must be between 5 and 1000" });
      }

      const stripe = await getUncachableStripeClient();
      const baseUrl = `${req.protocol}://${req.get('host')}`;
      const dollarAmount = kudosAmount * 200; // $2 per kudos in cents

      const session = await stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: [
          {
            price_data: {
              currency: 'usd',
              product_data: {
                name: `${kudosAmount} Kudos`,
                description: 'Use kudos to read and rate screenplays',
              },
              unit_amount: dollarAmount,
            },
            quantity: 1,
          },
        ],
        mode: 'payment',
        success_url: `${baseUrl}/wallet?kudos_success=true&session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${baseUrl}/wallet?kudos_cancelled=true`,
        metadata: {
          userId,
          type: 'kudos_purchase',
          kudosAmount: kudosAmount.toString(),
        },
      });

      await storage.createKudosPurchase({
        userId,
        stripeSessionId: session.id,
        kudosAmount,
        dollarAmount,
        status: "pending",
      });

      res.json({ checkoutUrl: session.url, sessionId: session.id });
    } catch (error) {
      console.error("Error creating kudos checkout:", error);
      res.status(500).json({ message: "Failed to create checkout session" });
    }
  });

  app.post("/api/kudos/purchase/verify", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { sessionId } = req.body;

      if (!sessionId) {
        return res.status(400).json({ message: "Session ID required" });
      }

      const existingPurchase = await storage.getKudosPurchaseBySessionId(sessionId);
      if (!existingPurchase) {
        return res.status(404).json({ message: "Purchase record not found" });
      }
      if (existingPurchase.userId !== userId) {
        return res.status(403).json({ message: "Purchase does not belong to this user" });
      }
      if (existingPurchase.status !== "pending") {
        return res.json({ success: true, message: "Purchase already verified" });
      }

      const stripe = await getUncachableStripeClient();
      const session = await stripe.checkout.sessions.retrieve(sessionId);

      if (session.metadata?.userId !== userId) {
        return res.status(403).json({ message: "Session does not belong to this user" });
      }

      if (session.payment_status === 'paid') {
        const kudosAmount = parseInt(session.metadata?.kudosAmount || "0");
        const result = await storage.completeKudosPurchase(
          sessionId,
          session.payment_intent as string,
          userId,
          kudosAmount
        );

        if (result.success) {
          res.json({ success: true, message: "Purchase verified", kudosAmount });
        } else {
          res.status(400).json({ success: false, message: result.error });
        }
      } else {
        res.json({ success: false, message: "Payment not completed" });
      }
    } catch (error) {
      console.error("Error verifying kudos purchase:", error);
      res.status(500).json({ message: "Failed to verify purchase" });
    }
  });

  // Script access routes
  app.get("/api/scripts/:id/access", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const scriptId = req.params.id;

      const script = await storage.getScriptWithUser(scriptId);
      if (!script) {
        return res.status(404).json({ message: "Script not found" });
      }

      // Script owners always have access
      if (script.userId === userId) {
        return res.json({ hasAccess: true, isOwner: true, price: 0 });
      }

      // Check if user is a writer with pending reviews (free access for reviewing)
      const userStats = await storage.getUserStats(userId);
      const isWriter = userStats && userStats.scriptsUploaded > 0;
      const hasPendingReviews = userStats && userStats.kudosToDistribute > 0;

      // Writers who still have kudos to distribute get free access for reviewing
      if (isWriter && hasPendingReviews) {
        const hasReviewed = await storage.hasUserReviewedScript(userId, scriptId);
        return res.json({
          hasAccess: true,
          isWriter: true,
          canReview: !hasReviewed,
          hasReviewed,
          price: 0,
        });
      }

      // Check if user has purchased access
      const hasAccess = await storage.hasScriptAccess(userId, scriptId);
      const price = await storage.getScriptAccessPrice(scriptId);

      res.json({
        hasAccess,
        isOwner: false,
        isWriter: !!isWriter,
        price: hasAccess ? 0 : price,
      });
    } catch (error) {
      console.error("Error checking script access:", error);
      res.status(500).json({ message: "Failed to check script access" });
    }
  });

  app.post("/api/scripts/:id/purchase-access", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const scriptId = req.params.id;

      const script = await storage.getScript(scriptId);
      if (!script) {
        return res.status(404).json({ message: "Script not found" });
      }

      // Can't purchase access to own script
      if (script.userId === userId) {
        return res.status(400).json({ message: "You already own this script" });
      }

      const price = await storage.getScriptAccessPrice(scriptId);
      const result = await storage.purchaseScriptAccess(userId, scriptId, price);

      if (result.success) {
        res.json({ success: true, kudosPaid: price });
      } else {
        res.status(400).json({ success: false, message: result.error });
      }
    } catch (error) {
      console.error("Error purchasing script access:", error);
      res.status(500).json({ message: "Failed to purchase access" });
    }
  });

  app.post("/api/scripts/:id/tip", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const scriptId = req.params.id;
      const { kudosAmount } = req.body;

      if (!kudosAmount || kudosAmount < 1 || kudosAmount > 100) {
        return res.status(400).json({ message: "Tip amount must be between 1 and 100 kudos" });
      }

      const script = await storage.getScript(scriptId);
      if (!script) {
        return res.status(404).json({ message: "Script not found" });
      }

      if (script.userId === userId) {
        return res.status(400).json({ message: "Cannot tip your own script" });
      }

      const result = await storage.tipScript(userId, scriptId, kudosAmount);

      if (result.success) {
        res.json({ success: true, kudosTipped: kudosAmount });
      } else {
        res.status(400).json({ success: false, message: result.error });
      }
    } catch (error) {
      console.error("Error tipping script:", error);
      res.status(500).json({ message: "Failed to send tip" });
    }
  });

  // Script routes
  app.post("/api/scripts", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;

      // Check for valid unused payment
      const unusedPayment = await storage.getUnusedUploadPayment(userId);
      if (!unusedPayment) {
        return res.status(402).json({ 
          message: "Payment required. Please pay $100 to upload a screenplay.",
          requiresPayment: true 
        });
      }

      const validatedData = insertScriptSchema.parse({
        ...req.body,
        userId,
      });

      // Use transactional method to create script, mark payment used, and update stats atomically
      const result = await storage.createScriptWithPayment(validatedData, unusedPayment.id);
      
      if (!result.success) {
        return res.status(400).json({ message: result.error || "Failed to create script" });
      }

      res.json(result.script);
    } catch (error: any) {
      console.error("Error creating script:", error);
      res.status(400).json({ message: error.message || "Failed to create script" });
    }
  });

  app.get("/api/scripts/my-scripts", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const scripts = await storage.getScriptsByUser(userId);
      res.json(scripts);
    } catch (error) {
      console.error("Error fetching user scripts:", error);
      res.status(500).json({ message: "Failed to fetch scripts" });
    }
  });

  app.get("/api/scripts/my-scripts/stats", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const scripts = await storage.getScriptsByUser(userId);
      
      const scriptsWithStats = await Promise.all(
        scripts.map(async (script) => {
          const reviews = await storage.getReviewsForScript(script.id);
          const reviewCount = reviews.length;
          const averageRating = reviewCount > 0
            ? reviews.reduce((sum, r) => sum + r.kudosGiven, 0) / reviewCount
            : 0;
          
          return {
            ...script,
            reviewCount,
            averageRating: Math.round(averageRating * 10) / 10,
            recentReviews: reviews.slice(0, 3),
          };
        })
      );
      
      res.json(scriptsWithStats);
    } catch (error) {
      console.error("Error fetching script stats:", error);
      res.status(500).json({ message: "Failed to fetch script statistics" });
    }
  });

  app.get("/api/scripts/:id", isAuthenticated, async (req, res) => {
    try {
      const script = await storage.getScriptWithUser(req.params.id);
      if (!script) {
        return res.status(404).json({ message: "Script not found" });
      }
      res.json(script);
    } catch (error) {
      console.error("Error fetching script:", error);
      res.status(500).json({ message: "Failed to fetch script" });
    }
  });

  app.get("/api/scripts/:id/reviews", isAuthenticated, async (req, res) => {
    try {
      const reviews = await storage.getReviewsForScript(req.params.id);
      res.json(reviews);
    } catch (error) {
      console.error("Error fetching reviews:", error);
      res.status(500).json({ message: "Failed to fetch reviews" });
    }
  });

  app.get("/api/scripts", isAuthenticated, async (req, res) => {
    try {
      const genre = req.query.genre as string | undefined;
      const sortBy = req.query.sortBy as string | undefined;
      const search = req.query.search as string | undefined;
      const scripts = await storage.getActiveScripts(genre, sortBy, search);
      res.json(scripts);
    } catch (error) {
      console.error("Error fetching scripts:", error);
      res.status(500).json({ message: "Failed to fetch scripts" });
    }
  });

  app.get("/api/trending", isAuthenticated, async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 10;
      const scripts = await storage.getTrendingScripts(limit);
      res.json(scripts);
    } catch (error) {
      console.error("Error fetching trending scripts:", error);
      res.status(500).json({ message: "Failed to fetch trending scripts" });
    }
  });

  app.get("/api/leaderboard", isAuthenticated, async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 10;
      const writers = await storage.getTopWriters(limit);
      res.json(writers);
    } catch (error) {
      console.error("Error fetching leaderboard:", error);
      res.status(500).json({ message: "Failed to fetch leaderboard" });
    }
  });

  // Review routes
  app.post("/api/reviews", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = insertReviewSchema.parse({
        ...req.body,
        reviewerId: userId,
      });

      // Validate kudos value (1-10)
      if (validatedData.kudosGiven < 1 || validatedData.kudosGiven > 10) {
        return res.status(400).json({ message: "Kudos must be between 1 and 10" });
      }

      // Check if user already reviewed this script
      const hasReviewed = await storage.hasUserReviewedScript(
        userId,
        validatedData.scriptId
      );
      if (hasReviewed) {
        return res.status(400).json({ message: "You have already reviewed this script" });
      }

      // Don't allow reviewing own scripts
      const script = await storage.getScript(validatedData.scriptId);
      if (script && script.userId === userId) {
        return res.status(400).json({ message: "You cannot review your own script" });
      }

      // Check if user has enough kudos
      const userStatsData = await storage.getUserStats(userId);
      if (!userStatsData || userStatsData.kudosToDistribute < validatedData.kudosGiven) {
        return res.status(400).json({ message: "Insufficient kudos" });
      }

      // Create review
      const review = await storage.createReview(validatedData);

      // Update script kudos
      await storage.updateScriptKudos(validatedData.scriptId, validatedData.kudosGiven);

      // Update script owner's total kudos received (already have script from earlier check)
      if (script) {
        const scriptOwnerStats = await storage.getUserStats(script.userId);
        if (scriptOwnerStats) {
          await storage.incrementUserStatsField(
            script.userId,
            "totalKudosReceived",
            validatedData.kudosGiven
          );
        } else {
          await storage.createUserStats({
            userId: script.userId,
            kudosToDistribute: 0,
            reviewsCompleted: 0,
            scriptsUploaded: 0,
            totalKudosReceived: validatedData.kudosGiven,
          });
        }
      }

      // Update reviewer's stats
      const newKudosToDistribute = userStatsData.kudosToDistribute - validatedData.kudosGiven;
      const newReviewsCompleted = userStatsData.reviewsCompleted + 1;
      
      await storage.updateUserStats(userId, {
        kudosToDistribute: newKudosToDistribute,
        reviewsCompleted: newReviewsCompleted,
      });

      // Activation logic: Check how many complete review batches have been done
      // Each batch = 5 reviews. Activate one script per batch when all kudos from that batch are spent
      const userScripts = await storage.getScriptsByUser(userId);
      const pendingScripts = userScripts.filter(s => s.status === "pending_review");
      const activatedScripts = userScripts.filter(s => s.status === "active");
      
      // Expected kudos = 50 per script uploaded
      const expectedTotalKudos = userStatsData.scriptsUploaded * 50;
      const kudosSpent = expectedTotalKudos - newKudosToDistribute;
      
      // How many complete 50-kudos batches have been spent?
      const completedKudosBatches = Math.floor(kudosSpent / 50);
      
      // How many complete 5-review batches have been done?
      const completedReviewBatches = Math.floor(newReviewsCompleted / 5);
      
      // Number of scripts that should be active = minimum of kudos and review batches completed
      const shouldBeActive = Math.min(completedKudosBatches, completedReviewBatches);
      const currentlyActive = userScripts.filter(s => s.status === "active").length;
      const toActivate = shouldBeActive - currentlyActive;
      
      // Activate scripts in order of creation (oldest first)
      if (toActivate > 0 && pendingScripts.length > 0) {
        for (let i = 0; i < Math.min(toActivate, pendingScripts.length); i++) {
          await storage.updateScriptStatus(pendingScripts[i].id, "active");
        }
      }

      res.json(review);
    } catch (error: any) {
      console.error("Error creating review:", error);
      res.status(400).json({ message: error.message || "Failed to create review" });
    }
  });

  // Wallet/Payout routes
  app.get("/api/wallet/balance", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const balance = await storage.getAvailableKudosBalance(userId);
      const stats = await storage.getUserStats(userId);
      
      res.json({
        availableKudos: balance,
        totalKudosReceived: stats?.totalKudosReceived || 0,
        kudosCashedOut: stats?.kudosCashedOut || 0,
        dollarValue: balance,
      });
    } catch (error) {
      console.error("Error fetching wallet balance:", error);
      res.status(500).json({ message: "Failed to fetch wallet balance" });
    }
  });

  app.get("/api/wallet/payouts", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const payouts = await storage.getPayoutRequestsByUser(userId);
      res.json(payouts);
    } catch (error) {
      console.error("Error fetching payouts:", error);
      res.status(500).json({ message: "Failed to fetch payouts" });
    }
  });

  app.post("/api/wallet/cashout", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { kudosAmount } = req.body;

      if (!kudosAmount || kudosAmount < 1) {
        return res.status(400).json({ message: "Invalid kudos amount" });
      }

      const result = await storage.processCashoutTransaction(userId, kudosAmount);
      
      if (!result.success) {
        return res.status(400).json({ message: result.error });
      }

      res.json({
        payout: result.payout,
        message: `Successfully requested cashout of ${kudosAmount} kudos ($${kudosAmount})`,
      });
    } catch (error: any) {
      console.error("Error processing cashout:", error);
      res.status(400).json({ message: error.message || "Failed to process cashout" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
